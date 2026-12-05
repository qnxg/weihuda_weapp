import { Text, View } from '@tarojs/components'
import React, { Fragment } from 'react'
import styles from './index.module.scss'
import type { FitnessItem } from '@/apis/pt/fitness'

interface Props {
  items: FitnessItem[]
}

/** 后端未给出权重时按下标兜底 */
const fallbackWeights = [20, 15, 10, 10, 20, 10, 15]

const weightsByName: Array<[RegExp, number]> = [
  [/50\s*米/, 20],
  [/体重|bmi|身高/i, 15],
  [/跳远/, 10],
  [/引体|仰卧/, 10],
  [/耐力|800|1000/, 20],
  [/体前屈/, 10],
  [/肺活量/, 15],
]

const getWeight = (name: string, index: number): number | undefined => {
  const matched = weightsByName.find(([pattern]) => pattern.test(name))
  return matched ? matched[1] : fallbackWeights[index]
}

/** 单项成绩按权重计入总分的部分 */
const getContribution = (score: number, weight: number): string => {
  const value = Math.round(((score * weight) / 100) * 10) / 10
  return Number.isInteger(value) ? `${value}` : value.toFixed(1)
}

const tintOf = (cls: string): string | undefined => {
  if (cls === 'green') {
    return '#00d378'
  }
  if (cls === 'red') {
    return '#ff5555'
  }
  return undefined
}

const MetricList: React.FC<Props> = props => {
  const { items } = props
  return (
    <View className={styles.container}>
      {items.map((item, index) => {
        const weight = getWeight(item.name, index)
        const tint = tintOf(item.class)
        return (
          <Fragment key={`${item.name}-${index}`}>
            {index > 0 && <View className={styles.divider} />}
            <View className={styles.row}>
              <View className={styles.line}>
                <View className={styles.title}>
                  <Text className={styles.name}>{item.name}</Text>
                  {weight !== undefined && (
                    <Text className={styles.weight}>{` (${weight}%)`}</Text>
                  )}
                </View>
                <View className={styles.score}>
                  <Text className={styles.value} style={{ color: tint }}>
                    {item.grade}
                  </Text>
                  <Text className={styles.unit}>分</Text>
                  {weight !== undefined && (
                    <Fragment>
                      <View className={styles.sep} />
                      <Text className={styles.contribution}>
                        {`+${getContribution(item.grade, weight)}`}
                      </Text>
                    </Fragment>
                  )}
                </View>
              </View>
              {(item.score !== '' || item.rank !== '') && (
                <View className={styles.line}>
                  <View className={styles.detail}>{item.score}</View>
                  {item.rank !== '' && (
                    <View
                      className={styles.rank}
                      style={{ backgroundColor: tint }}
                    >
                      {item.rank}
                    </View>
                  )}
                </View>
              )}
            </View>
          </Fragment>
        )
      })}
    </View>
  )
}

export default MetricList
