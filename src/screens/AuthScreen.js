import { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform,
  ScrollView, ActivityIndicator, Alert,
} from 'react-native'
import { useAuth } from '../context/AuthContext'
import { colors, spacing, radius, typography } from '../lib/theme'

export default function AuthScreen() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState('signin')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async () => {
    if (!form.email || !form.password) return Alert.alert('Missing fields', 'Please fill in all fields.')
    if (mode === 'signup' && !form.name) return Alert.alert('Missing name', 'Please enter your name.')
    setLoading(true)
    try {
      if (mode === 'signup') await signUp(form.email.trim(), form.password, form.name.trim())
      else await signIn(form.email.trim(), form.password)
    } catch (err) {
      Alert.alert('Error', err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        {/* Logo */}
        <View style={s.logoWrap}>
          <Text style={s.logoText}>Kin<Text style={s.logoDot}>.</Text></Text>
          <Text style={s.logoSub}>Your family, finally in sync.</Text>
        </View>

        {/* Card */}
        <View style={s.card}>
          {/* Mode tabs */}
          <View style={s.tabs}>
            {['signin','signup'].map(m => (
              <TouchableOpacity key={m} onPress={() => setMode(m)} style={[s.tab, mode===m && s.tabActive]}>
                <Text style={[s.tabText, mode===m && s.tabTextActive]}>
                  {m === 'signin' ? 'Sign in' : 'Create account'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {mode === 'signup' && (
            <View style={s.field}>
              <Text style={s.label}>Your name</Text>
              <TextInput style={s.input} value={form.name} onChangeText={v => set('name',v)}
                placeholder="e.g. Sarah" autoCapitalize="words" />
            </View>
          )}

          <View style={s.field}>
            <Text style={s.label}>Email</Text>
            <TextInput style={s.input} value={form.email} onChangeText={v => set('email',v)}
              placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" />
          </View>

          <View style={s.field}>
            <Text style={s.label}>Password</Text>
            <TextInput style={s.input} value={form.password} onChangeText={v => set('password',v)}
              placeholder="••••••••" secureTextEntry returnKeyType="done" onSubmitEditing={handleSubmit} />
          </View>

          <TouchableOpacity style={s.btn} onPress={handleSubmit} disabled={loading} activeOpacity={0.85}>
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={s.btnText}>{mode === 'signin' ? 'Sign in' : 'Create my family'}</Text>
            }
          </TouchableOpacity>
        </View>

        <Text style={s.hint}>No Supabase? App runs in demo mode with local data.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const s = StyleSheet.create({
  root:       { flex: 1, backgroundColor: colors.bg },
  scroll:     { flexGrow: 1, justifyContent: 'center', padding: spacing.xl },
  logoWrap:   { alignItems: 'center', marginBottom: spacing.xxl },
  logoText:   { fontFamily: typography.serif, fontSize: typography.sizes.hero, color: colors.text },
  logoDot:    { color: colors.green },
  logoSub:    { fontSize: typography.sizes.base, color: colors.text2, marginTop: spacing.xs },
  card:       { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.xl,
                borderWidth: 1, borderColor: colors.border },
  tabs:       { flexDirection: 'row', backgroundColor: colors.surface2, borderRadius: radius.sm,
                padding: 3, marginBottom: spacing.lg, gap: 4 },
  tab:        { flex: 1, paddingVertical: 8, borderRadius: radius.sm - 2, alignItems: 'center' },
  tabActive:  { backgroundColor: colors.surface, shadowColor:'#000', shadowOpacity:0.06, shadowRadius:3, elevation:2 },
  tabText:    { fontSize: typography.sizes.sm, color: colors.text2 },
  tabTextActive: { color: colors.text, fontWeight: typography.weights.medium },
  field:      { marginBottom: spacing.md },
  label:      { fontSize: typography.sizes.sm, fontWeight: typography.weights.medium, color: colors.text2, marginBottom: 5 },
  input:      { borderWidth: 1, borderColor: colors.borderStrong, borderRadius: radius.sm,
                padding: spacing.md, fontSize: typography.sizes.base, color: colors.text,
                backgroundColor: colors.surface },
  btn:        { backgroundColor: colors.green, borderRadius: radius.full, paddingVertical: 13,
                alignItems: 'center', marginTop: spacing.sm },
  btnText:    { color: '#fff', fontSize: typography.sizes.md, fontWeight: typography.weights.medium },
  hint:       { textAlign: 'center', marginTop: spacing.xl, fontSize: typography.sizes.xs, color: colors.text3 },
})
