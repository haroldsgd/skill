import { forwardRef, useState } from 'react'
import { Text, TextInput, View } from 'react-native'
import type { TextInputProps } from 'react-native'

interface InputProps extends TextInputProps {
  label?: string
  error?: string
  hint?: string
}

export const Input = forwardRef<TextInput, InputProps>(function Input(
  { label, error, hint, onFocus, onBlur, ...rest },
  ref,
) {
  const [focused, setFocused] = useState(false)

  return (
    <View className="w-full">
      {label && (
        <Text className="text-text-secondary text-sm font-medium mb-2">{label}</Text>
      )}
      <View
        className={[
          'h-12 px-4 rounded-md bg-bg-input border',
          error ? 'border-danger' : focused ? 'border-primary' : 'border-border',
        ].join(' ')}
      >
        <TextInput
          ref={ref}
          className="flex-1 text-text-primary text-base font-sans"
          placeholderTextColor="#737373"
          onFocus={(e) => {
            setFocused(true)
            onFocus?.(e)
          }}
          onBlur={(e) => {
            setFocused(false)
            onBlur?.(e)
          }}
          {...rest}
        />
      </View>
      {error ? (
        <Text className="text-danger text-xs mt-1.5">{error}</Text>
      ) : hint ? (
        <Text className="text-text-tertiary text-xs mt-1.5">{hint}</Text>
      ) : null}
    </View>
  )
})
