import { Image, Text, View } from 'react-native'

interface AvatarProps {
  uri?: string | null
  name: string
  size?: number
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0]!.charAt(0).toUpperCase()
  return (parts[0]!.charAt(0) + parts[parts.length - 1]!.charAt(0)).toUpperCase()
}

export function Avatar({ uri, name, size = 44 }: AvatarProps) {
  const dimensions = { width: size, height: size, borderRadius: size / 2 }

  if (uri) {
    return <Image source={{ uri }} style={dimensions} />
  }

  return (
    <View
      style={dimensions}
      className="bg-bg-elevated items-center justify-center"
    >
      <Text
        className="text-text-primary font-semibold"
        style={{ fontSize: size * 0.38 }}
      >
        {initials(name)}
      </Text>
    </View>
  )
}
