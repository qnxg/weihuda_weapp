import { View } from '@tarojs/components'
import React, { Fragment } from 'react'
import styles from './index.module.scss'
import type { Fitness } from '@/apis/pt/fitness'

type EyeData = Fitness['eye']

interface Props {
  data: EyeData
}

interface EyeField {
  label: string
  left: keyof EyeData
  right: keyof EyeData
}

const fields: EyeField[] = [
  { label: '裸眼视力', left: 'eyesight_left', right: 'eyesight_right' },
  { label: '串镜', left: 'eye_mirror_left', right: 'eye_mirror_right' },
  {
    label: '屈光不正',
    left: 'eye_ametropia_left',
    right: 'eye_ametropia_right',
  },
]

const show = (value: string | undefined): string =>
  value && value.trim() !== '' ? value : '—'

const EyeCard: React.FC<Props> = props => {
  const { data } = props
  return (
    <View className={styles.container}>
      <View className={styles.title}>视力</View>
      {fields.map((field, index) => (
        <Fragment key={field.label}>
          {index > 0 && <View className={styles.divider} />}
          <View className={styles.row}>
            <View className={styles.label}>{field.label}</View>
            <View className={styles.values}>
              <View className={styles.cell}>
                <View className={styles.side}>左</View>
                <View className={styles.value}>{show(data[field.left])}</View>
              </View>
              <View className={styles.cell}>
                <View className={styles.side}>右</View>
                <View className={styles.value}>{show(data[field.right])}</View>
              </View>
            </View>
          </View>
        </Fragment>
      ))}
    </View>
  )
}

export default EyeCard
