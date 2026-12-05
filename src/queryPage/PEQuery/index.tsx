import Taro from '@tarojs/taro'
import React, { useCallback, useEffect, useState } from 'react'
import EyeCard from './components/EyeCard'
import MetricList from './components/MetricList'
import Summary from './components/Summary'
import { getFitnessApi, type Fitness } from '@/apis/pt/fitness'
import { getCurrentXnXq } from '@/apis/semester'
import { getUserInfoApi } from '@/apis/userInfo'
import NoData from '@/components/NoData'
import PullRefresh from '@/components/PullRefresh'
import Tab from '@/components/Tab'
import usePromise from '@/utils/hooks/usePromise'

const getAvailableYears = async (): Promise<number[]> => {
  const [enterYear, [currentXn]] = await Promise.all([
    getUserInfoApi().then(v => v.enter),
    getCurrentXnXq(),
  ])

  const res: Array<number> = []
  for (let i = 0; enterYear + i <= currentXn; ++i) {
    res.unshift(enterYear + i)
  }
  return res
}

const hasEyeData = (eye: Fitness['eye'] | undefined): boolean =>
  eye !== undefined &&
  Object.values(eye).some(
    value => typeof value === 'string' && value.trim() !== ''
  )

const Index: React.FC = () => {
  const [years] = usePromise(getAvailableYears, [], [getAvailableYears])

  const [currentTabIndex, setCurrentTabIndex] = useState<number | null>(null)
  useEffect(() => {
    setCurrentTabIndex(old => {
      if (old === null && years.length !== 0) {
        return 0
      } else {
        return old
      }
    })
  }, [years.length])

  const [tabData, setTabData] = useState<(Fitness | null)[]>(
    new Array(years.length).fill(null)
  )
  useEffect(() => {
    setTabData(new Array(years.length).fill(null))
  }, [years])

  const run = useCallback(async () => {
    if (currentTabIndex === null) {
      return
    }
    await Taro.showLoading({
      mask: true,
      title: '加载中...',
    })
    try {
      // 发起请求
      const res = await getFitnessApi(years[currentTabIndex]!)
      // 更新数据
      const newData = [...tabData]
      // 设置数据
      newData[currentTabIndex] = res
      setTabData(newData)
    } catch (error) {
      await Taro.showToast({
        icon: 'none',
        title: error.toString(),
      })
    } finally {
      Taro.hideLoading()
    }
  }, [currentTabIndex, tabData, years])

  useEffect(() => {
    if (currentTabIndex === null) {
      return
    }
    if (tabData[currentTabIndex] === null) {
      void run()
    }
  }, [currentTabIndex, run, tabData])

  const refresh = async (close: () => void) => {
    try {
      await run()
    } catch (e) {
      console.log(e)
    }
    close()
  }

  const onChangeTab = (index: number): void => {
    setCurrentTabIndex(index)
  }

  const tabItems = tabData.map((item, index) => ({
    key: years[index]!,
    label: years[index],
    body: (
      <PullRefresh runFunc={refresh} topGap={68}>
        {item === null ? (
          <NoData text='暂无体测数据' />
        ) : (
          <>
            <Summary data={item} />
            {item.items && item.items.length > 0 && (
              <MetricList items={item.items} />
            )}
            {hasEyeData(item.eye) && <EyeCard data={item.eye} />}
          </>
        )}
      </PullRefresh>
    ),
  }))

  return (
    <Tab current={currentTabIndex} onChange={onChangeTab} items={tabItems} />
  )
}

export default Index
