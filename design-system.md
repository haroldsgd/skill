# Pakt — Design System

**Inspired by:** Nike Run Club · Nike Training Club  
**Version:** 1.0 — MVP  
**Stack:** React Native · Expo · NativeWind v4 · TypeScript

---

## Table of Contents

1. [Design Philosophy](#1-design-philosophy)
2. [Color Palette](#2-color-palette)
3. [Typography](#3-typography)
4. [Spacing & Layout](#4-spacing--layout)
5. [Component Specs](#5-component-specs)
6. [Screen Layouts](#6-screen-layouts)
7. [Motion & Interaction](#7-motion--interaction)
8. [Dark Mode](#8-dark-mode)
9. [Iconography](#9-iconography)
10. [Accessibility](#10-accessibility)
11. [tailwind.config.js — Full Token Setup](#11-tailwindconfigjs--full-token-setup)

---

## 1. Design Philosophy

### Brand voice
**Athletic accountability.** Pakt is not a gentle wellness app — it is a commitment engine. Every pixel should communicate that missing a day has consequences. The visual language is borrowed from sports performance tools: bold, direct, data-forward, zero decoration.

### Three principles

**1. The number is the message.**  
The streak number owns the screen. Like the distance display in NRC ("1.41 miles"), the streak counter is the first thing the eye lands on. No gradients behind it. No shadows softening it. Black background, white number, orange accent. That's the whole Home screen story.

**2. Status is binary — and visible.**  
Completed = solid check, bright color. Not completed = hollow circle, muted. The group's daily state should be readable in two seconds without reading any text. Use form and color, not labels.

**3. Friction is earned, not given.**  
Check-in must be one tap. Every other interaction follows the same rule: get the user to their goal with minimum steps. Onboarding, joining a group, creating a habit — all under three taps from entry point.

### What this is NOT
- Not pastel. Not rounded cards with drop shadows.
- Not "motivational" with emoji-heavy microcopy.
- Not a dashboard with charts everywhere.
- Not light-mode-first.

---

## 2. Color Palette

### Primary — Pakt Orange
Directly inspired by Nike Run Club's action color. High energy. High contrast on black. The only color used for CTAs, streak numbers, and active states.

| Token | Hex | NativeWind | Usage |
|---|---|---|---|
| `orange` | `#FF5C00` | `bg-orange` / `text-orange` | CTAs, streak number accent, active tab |
| `orange-dim` | `#CC4A00` | `bg-orange-dim` | Pressed/active state of orange elements |
| `orange-muted` | `#FF5C001A` | `bg-orange-muted` | Orange tint for background fills (10% opacity) |

### Neutrals — Dark Base
Default theme is dark, identical to Nike apps. White is used as the strong type color, not as background.

| Token | Hex | NativeWind | Usage |
|---|---|---|---|
| `black` | `#0A0A0A` | `bg-black` | Primary screen background |
| `surface` | `#141414` | `bg-surface` | Card / component background |
| `surface-raised` | `#1E1E1E` | `bg-surface-raised` | Elevated surface (bottom sheet, modal) |
| `border` | `#2A2A2A` | `border-border` | Dividers, card borders |
| `border-subtle` | `#1F1F1F` | `border-border-subtle` | Very subtle separators |
| `white` | `#FFFFFF` | `text-white` | Primary text, high-emphasis labels |
| `gray-400` | `#9CA3AF` | `text-gray-400` | Secondary text, subtitles |
| `gray-600` | `#4B5563` | `text-gray-600` | Tertiary text, placeholder text |

### Semantic Colors

| Token | Hex | NativeWind | Usage |
|---|---|---|---|
| `success` | `#22C55E` | `text-success` / `bg-success` | Habit completed, all members done |
| `success-muted` | `#22C55E1A` | `bg-success-muted` | Completed badge background |
| `danger` | `#EF4444` | `text-danger` / `bg-danger` | Streak broken, missed habit |
| `danger-muted` | `#EF44441A` | `bg-danger-muted` | Missed badge background |
| `warning` | `#F59E0B` | `text-warning` | Reminder states, partially done group |

### Light Mode Overrides (optional, V2)
In MVP, dark is the only mode. If light mode is added in V2, map:
- `black` → `#FFFFFF`
- `surface` → `#F5F5F5`
- `white` → `#111111`
- `border` → `#E5E7EB`
- `orange` stays `#FF5C00`

---

## 3. Typography

### Font family
**Space Grotesk** — geometric sans-serif. Bold weights feel athletic and modern, similar to the typeface energy in Nike apps. Available via `@expo-google-fonts/space-grotesk`.

Use **Inter** as a fallback for body text if Space Grotesk is unavailable on device.

```bash
npx expo install @expo-google-fonts/space-grotesk @expo-google-fonts/inter
```

```typescript
// In root layout useFonts call:
import {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk'
import {
  Inter_400Regular,
  Inter_500Medium,
} from '@expo-google-fonts/inter'
```

### Type scale

| Token | Size (px) | Line Height | Weight | NativeWind class | Usage |
|---|---|---|---|---|---|
| `text-xs` | 12px | 16px | Regular | `text-xs` | Captions, timestamps, fine print |
| `text-sm` | 14px | 20px | Regular/Medium | `text-sm` | Helper text, secondary labels |
| `text-base` | 16px | 24px | Regular | `text-base` | Body text, descriptions |
| `text-lg` | 18px | 28px | Medium | `text-lg` | List item titles, card headers |
| `text-xl` | 20px | 28px | Bold | `text-xl` | Screen section titles |
| `text-2xl` | 24px | 32px | Bold | `text-2xl` | Screen headers |
| `text-4xl` | 36px | 44px | Bold | `text-4xl` | Group name hero |
| `text-streak` | 96px | 96px | Bold | custom | Streak number — the hero element |

### The Streak Number
The `text-streak` style is the most important type spec in the app. It mirrors the "1.41 miles" display in NRC: massive, fills the horizontal space, zero padding on sides.

```typescript
// In tailwind.config.js extend:
fontSize: {
  'streak': ['96px', { lineHeight: '96px', letterSpacing: '-4px' }],
  'streak-sm': ['64px', { lineHeight: '64px', letterSpacing: '-2px' }],
}
```

```tsx
// Usage in StreakCounter:
<Text
  className="font-bold text-white"
  style={{ fontSize: 96, lineHeight: 96, letterSpacing: -4, fontFamily: 'SpaceGrotesk_700Bold' }}
>
  {currentStreak}
</Text>
```

### Font usage rules
- **Space Grotesk Bold** — all numbers, streak count, screen headers, CTAs
- **Space Grotesk Medium** — habit names, member names, section labels
- **Inter Regular** — body descriptions, form placeholders, secondary text
- Never mix more than two weights in the same component
- Letter-spacing: tighten large text (`-2px` at 36px+, `-4px` at 72px+), leave body text at default

---

## 4. Spacing & Layout

### Base unit: 4px grid
NativeWind uses a 4px grid natively (Tailwind default). Prefer multiples of 4. The common denominators for Pakt:

| Token | Value | NativeWind |
|---|---|---|
| `space-1` | 4px | `p-1` / `m-1` |
| `space-2` | 8px | `p-2` / `m-2` |
| `space-3` | 12px | `p-3` / `m-3` |
| `space-4` | 16px | `p-4` / `m-4` |
| `space-5` | 20px | `p-5` / `m-5` |
| `space-6` | 24px | `p-6` / `m-6` |
| `space-8` | 32px | `p-8` / `m-8` |
| `space-10` | 40px | `p-10` / `m-10` |
| `space-12` | 48px | `p-12` / `m-12` |

### Screen padding
Every screen uses horizontal padding of **20px** (`px-5`). This matches the NRC screen margin, creating a consistent "rail" for content.

```tsx
// Standard screen wrapper:
<SafeAreaView className="flex-1 bg-black">
  <ScrollView className="flex-1 px-5" showsVerticalScrollIndicator={false}>
    {/* content */}
  </ScrollView>
</SafeAreaView>
```

### Safe areas
Always use `react-native-safe-area-context`. The status bar area is part of the design — never cover it, use `SafeAreaView` with `edges={['top', 'bottom']}`.

Bottom tabs sit above the safe area bottom inset. Add `paddingBottom: safeAreaInsets.bottom` to the tab bar.

### Section spacing
- Between major sections: `mb-8` (32px)
- Between list items: `mb-3` (12px) for compact, `mb-4` (16px) for standard
- Between label and content: `mb-2` (8px)
- Card internal padding: `p-4` (16px) for standard, `p-5` (20px) for hero cards

### Border radius system
Nike apps are predominantly **sharp-cornered** for primary surfaces, with soft radius only for pill-shaped tags and avatars.

| Element | Radius | NativeWind |
|---|---|---|
| Screen-level cards | 12px | `rounded-xl` |
| Buttons (primary) | 999px | `rounded-full` |
| Input fields | 10px | `rounded-[10px]` |
| Habit color dots | 999px | `rounded-full` |
| Avatar | 999px | `rounded-full` |
| Status badges | 6px | `rounded-md` |
| Bottom sheets | 20px top-only | `rounded-t-[20px]` |

---

## 5. Component Specs

### 5.1 StreakCounter
The hero of the Home screen. Occupies the top 40% of the screen.

**Layout:**
```
┌─────────────────────────────────────┐
│                                     │
│          [flame icon 32px]          │
│                                     │
│              96                     │  ← massive white number, centered
│                                     │
│            DAYS STREAK              │  ← text-xs tracking-widest orange, uppercase
│                                     │
│  Best: 14 days · Broken by: Marco   │  ← text-xs gray-400, centered
│                                     │
└─────────────────────────────────────┘
```

**States:**
- **Active (streak > 0):** White number, orange "DAYS STREAK" label, flame icon in orange
- **Zero/broken:** Number shows `0`, flame icon is gray-600, "DAYS STREAK" label is gray-400, "Broken by [name]" shows in danger color
- **Record day:** When current_streak === longest_streak && streak > 3, add a thin orange top border on the container (`border-t-2 border-orange`)

**Code notes:**
```tsx
// components/group/StreakDisplay.tsx
<View className="items-center justify-center py-10">
  <Ionicons
    name="flame"
    size={32}
    color={currentStreak > 0 ? '#FF5C00' : '#4B5563'}
  />
  <Text
    className="text-white font-bold mt-2"
    style={{ fontSize: 96, lineHeight: 96, letterSpacing: -4, fontFamily: 'SpaceGrotesk_700Bold' }}
  >
    {currentStreak}
  </Text>
  <Text className="text-orange text-xs tracking-widest uppercase mt-1 font-medium">
    Days Streak
  </Text>
  {longestStreak > 0 && (
    <Text className="text-gray-400 text-xs mt-2">
      Best: {longestStreak} days
      {brokenByName ? ` · Broken by: ${brokenByName}` : ''}
    </Text>
  )}
</View>
```

---

### 5.2 MemberRow
Shows a group member's name, avatar, and completion status for each active habit today.

**Layout:**
```
┌─────────────────────────────────────┐
│ [Avatar 44px]  Marco Polo    ● ● ●  │
│                              ✓ ✗ ○  │  ← habit status per icon
└─────────────────────────────────────┘
```

**Status indicators (per habit):**
- `completed` → green dot 10px (`bg-success rounded-full w-2.5 h-2.5`)
- `missed` → red dot 10px (`bg-danger rounded-full w-2.5 h-2.5`)
- `pending` (no log yet today) → hollow circle, border-gray-600 (`border border-gray-600 rounded-full w-2.5 h-2.5`)

**You (current user):** Highlight the row with `bg-surface-raised` background, add `(You)` in gray-400 after the name.

**Separator:** `border-b border-border` between rows, no separator after the last.

**Height:** 64px minimum (`min-h-16`) — touch target for accessibility.

**Code notes:**
```tsx
// components/group/MemberRow.tsx — props
interface MemberRowProps {
  userId: string
  name: string
  avatarUrl: string | null
  habitStatuses: Array<'completed' | 'missed' | 'pending'>
  isCurrentUser: boolean
}
```

---

### 5.3 HabitCard
Used in the Habits screen to list each habit. Also appears as a compact row within the Home check-in area.

**Full card (Habits screen):**
```
┌─────────────────────────────────────┐
│  [●] Running          [check 20px]  │
│      Active · 3 members             │
└─────────────────────────────────────┘
```

- Color dot: 12px circle, color from `habit.color` (one of 8 predefined)
- Icon: 24px, from `@expo/vector-icons/Ionicons`, color matches habit color
- Title: `text-lg font-medium text-white`
- Subtitle: `text-sm text-gray-400`
- Background: `bg-surface rounded-xl p-4`
- Active state: full opacity; inactive habit: 40% opacity, "(paused)" badge

**Compact row (Home screen, inside check-in section):**
```
[● icon]  Running          [CheckInButton]
```
No card background. Icon + name on the left, `CheckInButton` on the right.

**Predefined habit colors (8 options):**
```typescript
export const HABIT_COLORS = [
  '#FF5C00', // orange (Pakt primary)
  '#22C55E', // green
  '#3B82F6', // blue
  '#A855F7', // purple
  '#EC4899', // pink
  '#F59E0B', // amber
  '#06B6D4', // cyan
  '#EF4444', // red
] as const
```

---

### 5.4 CheckInButton
The single most important interactive element. One tap = check-in.

**States:**

| State | Visual | NativeWind |
|---|---|---|
| `idle` | Empty circle, white border, 48px | `w-12 h-12 rounded-full border-2 border-white` |
| `pressing` | Circle fills orange at 60% scale (spring animation) | reanimated |
| `completed` | Solid orange circle + white checkmark icon 20px | `w-12 h-12 rounded-full bg-orange items-center justify-center` |
| `missed` | Solid dark-red circle + white X icon | `w-12 h-12 rounded-full bg-danger-muted border border-danger items-center justify-center` |

**Tap target:** The touchable area must be at least 48×48px. Even if the visual circle is smaller, wrap with padding.

**Feedback:** On tap, trigger a `scale(0.85)` spring animation (100ms) then back to 1.0. Play a haptic (`Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)`) on completion.

**Completed state is not tappable** — the button is disabled once `status === 'completed'`. It becomes tappable again only if undo is triggered (before 23:00).

---

### 5.5 GroupHeader
Appears at the top of the Home screen, above the StreakCounter.

**Layout:**
```
Momentum Squad              [share icon]
4 members · Day 3 together
```

- Group name: `text-2xl font-bold text-white`
- Subtext: `text-sm text-gray-400`
- Share icon: `Ionicons name="share-outline"` size 22, color gray-400, right-aligned
- Separator below: `border-b border-border mb-6`

---

### 5.6 InviteCodeCard
Shown in Settings or after group creation. High-urgency design — the code should look copy-able.

**Layout:**
```
┌─────────────────────────────────────┐
│  INVITE CODE                        │
│                                     │
│         A3F9K2QX                    │  ← monospaced, large
│                                     │
│  [Copy link]        [Share]         │
└─────────────────────────────────────┘
```

- Card: `bg-surface-raised rounded-xl p-6 border border-border`
- Label: `text-xs tracking-widest text-gray-400 uppercase mb-4`
- Code: `text-3xl font-bold text-white tracking-[6px]` — use a monospace feel with `letterSpacing: 6`
- Buttons: two side-by-side buttons in `flex-row gap-3`, both `flex-1`
  - "Copy link" → secondary button style
  - "Share" → primary (orange) button style

---

### 5.7 Button variants

| Variant | Style | NativeWind |
|---|---|---|
| Primary | Orange background, white text | `bg-orange rounded-full py-4 items-center` |
| Secondary | Transparent, white border, white text | `border border-white rounded-full py-4 items-center` |
| Danger | Transparent, danger border, danger text | `border border-danger rounded-full py-4 items-center` |
| Ghost | No border, gray text | `py-4 items-center` |

All button text: `text-base font-bold` using `SpaceGrotesk_700Bold`. Full width by default (`w-full`).

**Pressed state for all buttons:** `opacity-70` applied via `Pressable`'s `pressed` state.

---

### 5.8 Input fields

```
label text-xs text-gray-400 uppercase tracking-widest mb-2
┌─────────────────────────────────────┐
│ placeholder / value                 │
└─────────────────────────────────────┘
```

- Background: `bg-surface rounded-[10px] px-4 py-4`
- Text: `text-base text-white font-medium`
- Placeholder: `color: '#4B5563'`
- Border on focus: `border border-orange` (add via `onFocus`/`onBlur` state)
- No border when unfocused — only the surface background differentiates it
- Error state: `border border-danger` + red helper text below (`text-xs text-danger mt-1`)

---

### 5.9 Bottom Tab Bar
Nike apps hide the tab bar label or use very minimal labels. Pakt uses short labels.

```
[home]   [checkmark]   [people]   [person]
  Hoy      Hábitos      Grupo      Perfil
```

- Bar background: `#0A0A0A` (same as screen bg — invisible separation)
- Top border: `1px solid #2A2A2A` — the only separator
- Active icon + label: `#FF5C00` (orange)
- Inactive: `#4B5563`
- Icon size: 24px
- Label: 11px, Inter_500Medium
- Bar height: 60px + safe area bottom inset

```typescript
tabBarStyle: {
  backgroundColor: '#0A0A0A',
  borderTopColor: '#2A2A2A',
  borderTopWidth: 1,
  height: 60 + insets.bottom,
  paddingBottom: insets.bottom,
  paddingTop: 8,
},
```

---

## 6. Screen Layouts

### 6.1 Splash Screen
Full black screen. Pakt wordmark centered — white, `SpaceGrotesk_700Bold`, 40px. Below it a small orange dot (8px). No animation needed for MVP; use `expo-splash-screen` to hold until fonts load.

```
[black background, full screen]

         PAKT
           ●
```

---

### 6.2 Auth screens (Login + Register)
Inspired by NTC onboarding: full-bleed dark, form fields at the bottom half, logo at the top.

**Structure (top to bottom):**
```
[StatusBar: light-content]

[32px top padding]
PAKT                             ← logo, left-aligned, text-3xl bold

[stretch to fill remaining space]

Email                            ← label
[input]

Password                         ← label
[input]

[Primary button — "Sign In"]

[Ghost button — "Don't have an account? Join"]

[bottom safe area]
```

- Background: `#0A0A0A`
- The form area should have `KeyboardAvoidingView` wrapping it
- Logo and form should be in separate `View`s so the form slides up with keyboard

**Register:** Same layout. Add Name field above Email. Below the primary button: "Already have an account? Sign In" ghost button.

---

### 6.3 Home Screen
The most important screen. Hierarchy: streak → group status → check-in.

**Structure (top to bottom):**
```
[SafeAreaView]
[ScrollView px-5]

GroupHeader (group name + share button)
────────────────────────────────────── border-border

StreakCounter (streak number, days label, best streak)

────────────────────────────────────── border-border mb-6

"TODAY"  ← section label: text-xs tracking-widest text-gray-400 uppercase

[MemberRow] × n members  ← each member's habit status

────────────────────────────────────── mb-6

"YOUR CHECK-IN"  ← section label (only if user has pending habits)

[HabitRow × n habits]  ← compact rows with CheckInButton

[BottomTabBar]
```

**If all habits are done for the user:** Replace "YOUR CHECK-IN" section with a full-width success banner:
```
┌─────────────────────────────────────┐
│  ✓  You're done for today.          │
└─────────────────────────────────────┘
```
`bg-success-muted border border-success rounded-xl p-4` with `text-success font-medium`.

**Pull-to-refresh:** Always enabled. The only way to update the group status without reopening the app.

---

### 6.4 Habits Screen
Admin sees "Add habit" button. All users see the list.

**Structure:**
```
[SafeAreaView]
[ScrollView px-5]

"ACTIVE HABITS"  ← section label

[HabitCard] × active habits

─── [+ Add habit]  ← admin only, ghost button style, full width, dashed border

"PAUSED"  ← section label, only if there are inactive habits

[HabitCard opacity-40] × inactive habits
```

**Add Habit — bottom sheet (not a new screen):**
Opens as a modal from bottom. Fields: Name, Icon (grid of 12 icons to pick), Color (8 swatches). Save button at the bottom. Max 3 active — if at max, disable the add button and show `text-xs text-gray-400` "Max 3 active habits" below.

---

### 6.5 Members Screen
Shows all group members and their weekly completion rate.

**Structure:**
```
[SafeAreaView]
[ScrollView px-5]

"GRUPO — 4 MEMBERS"  ← section label

[MemberRow extended] × n members

Each row shows:
  [Avatar 44px]  Marco Polo       Admin badge  →
                 Mon Tue Wed Thu Fri Sat Sun
                  ✓   ✓   ✗   ✓   ○   ○   ○
```

**Admin badge:** `text-xs text-orange bg-orange-muted rounded-md px-2 py-0.5 font-medium`

**Weekly mini-calendar:** 7 small dots (10px) per member. `bg-success` for completed days, `bg-danger` for missed, `bg-surface-raised` for future/unknown. No labels on the dots — just color.

---

### 6.6 Profile Screen

**Structure:**
```
[SafeAreaView]
[ScrollView px-5]

[Avatar 80px, centered]
[Name, text-2xl bold, centered]
[email, text-sm gray-400, centered]

mb-8

"STATS"
┌──────────────┐  ┌──────────────┐
│   42          │  │   89%         │
│   Total days  │  │   Completion  │
└──────────────┘  └──────────────┘

mb-8

[Secondary button: "Change photo"]

mb-4

[Danger ghost button: "Leave group"]
[Danger ghost button: "Sign out"]
```

Stats cards: `bg-surface rounded-xl p-5 flex-1`. Number: `text-3xl font-bold text-white`. Label: `text-xs text-gray-400 mt-1`.

---

## 7. Motion & Interaction

### Tap feedback — all interactive elements
Use `Pressable` over `TouchableOpacity`. On `pressed`, apply `opacity: 0.7` via the `style` prop callback:
```tsx
<Pressable style={({ pressed }) => pressed && { opacity: 0.7 }}>
```

### CheckIn animation
When a check-in succeeds, animate the `CheckInButton` with `react-native-reanimated`:
1. Scale down to 0.8 (spring, 100ms)
2. Scale up to 1.1 (spring, 150ms)
3. Settle to 1.0 (spring, 100ms)
4. Background color transitions from transparent to `#FF5C00`

```typescript
// Spring config for check-in:
withSpring(1, { damping: 15, stiffness: 300 })
```

### Streak break — notification moment
When the user opens the app and the streak is 0 after previously being > 0, show a modal (not an alert):
- Full-screen dark overlay
- Red flame icon (64px, color danger)
- "Streak lost." — `text-4xl font-bold text-white`
- "Marco missed yesterday." — `text-base text-gray-400`
- Previous streak number: `text-sm text-danger`
- Single "Got it" button — primary style

This modal should only show once per streak break event (track in AsyncStorage: `lastSeenStreakBrokenDate`).

### Pull-to-refresh
Use `RefreshControl` with `tintColor="#FF5C00"` to maintain brand color on the spinner.

### Loading skeletons
Never show an empty screen. Use skeleton placeholders that match the layout:
- `bg-surface-raised rounded-xl` rectangles with `opacity: 0.5`
- Animate with a pulse: opacity oscillates between 0.4 and 0.8 using `Animated.loop`
- StreakCounter skeleton: a large round rect 96×96px, centered

---

## 8. Dark Mode

Pakt is dark-mode-first. In MVP, do not implement light mode — use a forced dark color scheme.

### Force dark mode
```typescript
// app.json
{
  "expo": {
    "userInterfaceStyle": "dark"
  }
}
```

```tsx
// In root _layout.tsx:
import { useColorScheme } from 'react-native'
// Don't react to colorScheme — always render dark tokens
```

### Status bar
```tsx
<StatusBar style="light" backgroundColor="#0A0A0A" />
```

### NativeWind dark mode config
Since the app is always dark, do NOT use `dark:` variants in NativeWind. Use the base color tokens directly. This simplifies the code and avoids accidental light-mode rendering.

### Token mapping for when V2 adds light mode
If light mode is added later, wrap all color tokens in semantic names and then swap them. The table below shows what would change:

| Semantic token | Dark value | Light value |
|---|---|---|
| Screen background | `#0A0A0A` | `#FFFFFF` |
| Card surface | `#141414` | `#F5F5F5` |
| Primary text | `#FFFFFF` | `#111111` |
| Secondary text | `#9CA3AF` | `#6B7280` |
| Border | `#2A2A2A` | `#E5E7EB` |
| Orange accent | `#FF5C00` | `#FF5C00` |

---

## 9. Iconography

### Icon library
Use `@expo/vector-icons` — specifically `Ionicons`. It is pre-installed with Expo and requires no additional setup.

### Icon size standards

| Context | Size | Color |
|---|---|---|
| Tab bar icons | 24px | active: orange, inactive: gray-600 |
| In-list action icons | 20px | gray-400 |
| CTA / button icons | 20px | white |
| Habit icons | 24px | habit color |
| Flame (streak) | 32px | orange or gray-600 |
| Status icons (✓ ✗) | 14px | white (inside colored circles) |

### Recommended icon-to-habit mappings (predefined set for habit creation)

| Habit type | Ionicons name |
|---|---|
| Running / cardio | `walk-outline` |
| Gym / strength | `barbell-outline` |
| Reading | `book-outline` |
| Meditation | `leaf-outline` |
| Hydration | `water-outline` |
| Sleep | `moon-outline` |
| No alcohol | `wine-outline` |
| Study | `school-outline` |
| Diet | `nutrition-outline` |
| Cycling | `bicycle-outline` |
| Yoga | `body-outline` |
| Custom | `star-outline` |

### No illustrations in MVP
The app is data-only. No onboarding illustrations, no empty-state artwork. Use text + a single relevant icon for all empty states.

**Empty state format:**
```
[Ionicons icon 40px, gray-600]
"No habits yet."
"Ask your group admin to add one."
```
`items-center`, `gap-3`, centered vertically in the remaining screen space.

---

## 10. Accessibility

### Contrast ratios (WCAG AA minimum: 4.5:1 for text)

| Combination | Ratio | Pass |
|---|---|---|
| White text on `#0A0A0A` | 19.7:1 | ✅ AAA |
| Orange `#FF5C00` on `#0A0A0A` | 4.6:1 | ✅ AA |
| Gray `#9CA3AF` on `#0A0A0A` | 7.0:1 | ✅ AAA |
| White on `#141414` (surface) | 18.1:1 | ✅ AAA |
| White on `#FF5C00` (orange button) | 3.5:1 | ⚠️ Fail — use Bold weight to compensate (WCAG exception for large text) |
| Green `#22C55E` on `#0A0A0A` | 6.1:1 | ✅ AA |
| Red `#EF4444` on `#0A0A0A` | 4.8:1 | ✅ AA |

For the orange button: since button text is always 16px+ Bold, it qualifies as "large text" under WCAG, where 3:1 is sufficient. Still acceptable.

### Tap target sizes
Every interactive element must be at least **44×44px**. This is Apple HIG and Google Material requirement.

- `CheckInButton` circle may render at 48px — already good.
- Small icon buttons (share, close): wrap with `p-3` padding to inflate touch area.
- Tab bar items: Expo Tabs handles this by default.

```tsx
// For small icon buttons:
<Pressable
  className="p-3"
  accessibilityLabel="Share invite link"
  accessibilityRole="button"
>
  <Ionicons name="share-outline" size={22} color="#9CA3AF" />
</Pressable>
```

### Required accessibility labels
Every button without visible text **must** have `accessibilityLabel`:

| Component | accessibilityLabel |
|---|---|
| CheckInButton (idle) | "Mark [habit name] as done" |
| CheckInButton (completed) | "[habit name] completed" |
| Share button | "Share invite link" |
| Avatar (no text) | "[name]'s profile photo" |
| Close modal button | "Close" |

### Font scaling
React Native respects the system font size setting (`allowFontScaling`). For the streak number, set `allowFontScaling={false}` — an 8x scaled font would break the layout. For all other text, leave `allowFontScaling` at its default `true`.

---

## 11. tailwind.config.js — Full Token Setup

Replace the existing `tailwind.config.js` with this complete configuration. This overrides the previous blue-based palette with the Pakt Nike-inspired dark system.

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Primary
        orange: {
          DEFAULT: '#FF5C00',
          dim:     '#CC4A00',
          muted:   'rgba(255, 92, 0, 0.10)',
        },
        // Surfaces
        black:   '#0A0A0A',
        surface: {
          DEFAULT: '#141414',
          raised:  '#1E1E1E',
        },
        border: {
          DEFAULT: '#2A2A2A',
          subtle:  '#1F1F1F',
        },
        // Semantic
        success: {
          DEFAULT: '#22C55E',
          muted:   'rgba(34, 197, 94, 0.10)',
        },
        danger: {
          DEFAULT: '#EF4444',
          muted:   'rgba(239, 68, 68, 0.10)',
        },
        warning: '#F59E0B',
      },
      fontFamily: {
        display: ['SpaceGrotesk_700Bold'],
        medium:  ['SpaceGrotesk_500Medium'],
        body:    ['Inter_400Regular'],
        'body-medium': ['Inter_500Medium'],
      },
      fontSize: {
        // Streak hero sizes — set in component via style prop
        // (NativeWind doesn't support arbitrary px well for 96px+)
        // Use style={{ fontSize: 96 }} directly in StreakCounter
      },
      borderRadius: {
        'card': '12px',
        'input': '10px',
        'sheet': '20px',
      },
      spacing: {
        // Screen-level padding
        'screen': '20px',
      },
    },
  },
  plugins: [],
}
```

### Usage examples

```tsx
// Primary button
<Pressable className="bg-orange rounded-full py-4 w-full items-center">
  <Text className="text-white font-display text-base">Sign In</Text>
</Pressable>

// Secondary button
<Pressable className="border border-white rounded-full py-4 w-full items-center">
  <Text className="text-white font-display text-base">Join Us</Text>
</Pressable>

// Card surface
<View className="bg-surface rounded-card p-4">
  ...
</View>

// Elevated surface (modal / bottom sheet)
<View className="bg-surface-raised rounded-sheet p-6">
  ...
</View>

// Completed habit badge
<View className="bg-success-muted rounded-md px-2 py-0.5">
  <Text className="text-success text-xs font-body-medium">Done</Text>
</View>

// Section label
<Text className="text-xs text-gray-400 uppercase tracking-widest mb-3 font-body-medium">
  Today
</Text>

// Streak number (always via style prop for large sizes)
<Text
  allowFontScaling={false}
  className="text-white"
  style={{ fontSize: 96, lineHeight: 96, letterSpacing: -4, fontFamily: 'SpaceGrotesk_700Bold' }}
>
  {streak}
</Text>
```

---

*End of Pakt Design System v1.0*
