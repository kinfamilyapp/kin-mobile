import { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import { AuthProvider, useAuth } from './src/context/AuthContext'
import { AppProvider } from './src/context/AppContext'
import { usePushNotifications } from './src/hooks/usePushNotifications'
import AuthScreen from './src/screens/AuthScreen'
import CalendarScreen from './src/screens/CalendarScreen'
import ChoresScreen from './src/screens/ChoresScreen'
import MealsScreen from './src/screens/MealsScreen'
import { colors, spacing, typography } from './src/lib/theme'

const TABS = [
  { id:'calendar', label:'Calendar', emoji:'📅' },
  { id:'chores',   label:'Chores',   emoji:'✅' },
  { id:'meals',    label:'Meals',    emoji:'🍽️' },
]

function TabBar({ active, onPress }) {
  return (
    <View style={ts.bar}>
      {TABS.map(tab => (
        <TouchableOpacity key={tab.id} style={ts.tab} onPress={()=>onPress(tab.id)} activeOpacity={0.7}>
          <Text style={ts.emoji}>{tab.emoji}</Text>
          <Text style={[ts.label, active===tab.id && ts.labelActive]}>{tab.label}</Text>
          {active===tab.id && <View style={ts.dot}/>}
        </TouchableOpacity>
      ))}
    </View>
  )
}

function Header({ title }) {
  return (
    <View style={hs.header}>
      <Text style={hs.title}>{title}</Text>
      <Text style={hs.logo}>Kin<Text style={{color:colors.green}}>.</Text></Text>
    </View>
  )
}

function AppShell({ profile }) {
  const [tab, setTab] = useState('calendar')
  const { user } = useAuth()
  usePushNotifications(user?.id, profile?.family_id)
  const titles = { calendar:'Calendar', chores:'Chores', meals:'Meal Plan' }

  return (
    <View style={{flex:1,backgroundColor:colors.bg}}>
      <SafeAreaView style={{backgroundColor:colors.surface}} edges={['top']}/>
      <Header title={titles[tab]} />
      <View style={{flex:1}}>
        {tab==='calendar' && <CalendarScreen/>}
        {tab==='chores'   && <ChoresScreen/>}
        {tab==='meals'    && <MealsScreen/>}
      </View>
      <SafeAreaView style={{backgroundColor:colors.surface}} edges={['bottom']}>
        <TabBar active={tab} onPress={setTab}/>
      </SafeAreaView>
    </View>
  )
}

function AppRoot() {
  const { user, profile, loading, isConfigured } = useAuth()

  if (loading) {
    return (
      <View style={{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:colors.bg}}>
        <Text style={{fontFamily:typography.serif,fontSize:32,color:colors.text}}>
          Kin<Text style={{color:colors.green}}>.</Text>
        </Text>
      </View>
    )
  }

  if (isConfigured && !user) return <AuthScreen/>

  return (
    <AppProvider familyId={profile?.family_id??null}>
      <AppShell profile={profile}/>
    </AppProvider>
  )
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark"/>
      <AuthProvider>
        <AppRoot/>
      </AuthProvider>
    </SafeAreaProvider>
  )
}

const ts = StyleSheet.create({
  bar:       {flexDirection:'row',backgroundColor:colors.surface,borderTopWidth:1,borderTopColor:colors.border,paddingVertical:spacing.sm},
  tab:       {flex:1,alignItems:'center',paddingVertical:4},
  emoji:     {fontSize:20,marginBottom:2},
  label:     {fontSize:typography.sizes.xs,color:colors.text3},
  labelActive:{color:colors.green,fontWeight:typography.weights.medium},
  dot:       {width:4,height:4,borderRadius:2,backgroundColor:colors.green,marginTop:2},
})
const hs = StyleSheet.create({
  header: {flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:spacing.lg,paddingVertical:spacing.md,backgroundColor:colors.surface,borderBottomWidth:1,borderBottomColor:colors.border},
  title:  {fontFamily:typography.serif,fontSize:typography.sizes.xl,color:colors.text},
  logo:   {fontFamily:typography.serif,fontSize:typography.sizes.lg,color:colors.text},
})
