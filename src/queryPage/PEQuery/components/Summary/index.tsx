import { View } from '@tarojs/components'
import React from 'react'
import styles from './index.module.scss'
import type { Fitness } from '@/apis/pt/fitness'

interface Props {
  data: Fitness
}

const gradeColors: Array<[string, string]> = [
  ['优秀', '#48d197'],
  ['良好', '#74d9ff'],
  ['及格', '#ffc63f'],
  ['不及格', '#ff7584'],
]

const getGradeColor = (grade: string): string => {
  const matched = gradeColors.find(([key]) => grade.includes(key))
  return matched?.[1] ?? '#8f85d9'
}

const Summary: React.FC<Props> = props => {
  const { data } = props
  const { student, total } = data
  return (
    <View className={styles.container}>
      <View className={styles.info}>
        <View className={styles.student}>
          <View className={styles.name}>{student.name}</View>
          <View className={styles.number}>{student.number}</View>
        </View>
        <View
          className={styles.grade}
          style={{ backgroundColor: getGradeColor(total.grade) }}
        >
          {total.grade}
        </View>
      </View>
      <View className={styles.score}>{total.score}</View>
    </View>
  )
}

export default Summary
