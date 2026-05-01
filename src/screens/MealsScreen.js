import { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Modal, TextInput, KeyboardAvoidingView, Platform } from 'react-native'
import { format, startOfWeek, addDays } from 'date-fns'
import { useApp } from '../context/AppContext'
import { colors, spacing, radius, typography, shadows } from '../lib/theme'

const SLOTS   = ['breakfast','lunch','dinner','snack']
const EMOJI   = { breakfast:'🌅', lunch:'☀️', dinner:'🌙', snack:'🍎' }

function EditModal({ visible, date, slot, value, onClose, onSave }) {
  const [text, setText] = useState(value || '')
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}>
        <View style={ms.container}>
          <View style={ms.header}>
            <TouchableOpacity onPress={onClose}><Text style={ms.cancel}>Cancel</Text></TouchableOpacity>
            <Text style={ms.title}>{EMOJI[slot]} {slot.charAt(0).toUpperCase()+slot.slice(1)}</Text>
            <TouchableOpacity onPress={()=>{onSave(text);onClose()}}><Text style={ms.done}>Save</Text></TouchableOpacity>
          </View>
          <View style={{padding:spacing.lg}}>
            <Text style={ms.subtitle}>{date ? format(new Date(date+'T12:00:00'),'EEEE, MMMM d') : ''}</Text>
            <TextInput style={ms.input} value={text} onChangeText={setText}
              placeholder={`What's for ${slot}?`} placeholderTextColor={colors.text3}
              multiline autoFocus />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

export default function MealsScreen() {
  const { meals, saveMeal } = useApp()
  const [weekStart] = useState(startOfWeek(new Date()))
  const [editing, setEditing] = useState(null)

  const days = Array.from({length:7},(_,i)=>addDays(weekStart,i))
  const todayStr = format(new Date(),'yyyy-MM-dd')

  const getMeal = (date, slot) => meals[format(date,'yyyy-MM-dd')]?.[slot] || ''

  return (
    <View style={s.root}>
      <ScrollView contentContainerStyle={{padding:spacing.lg,paddingBottom:40}}>
        <Text style={s.weekLabel}>Week of {format(weekStart,'MMMM d')}</Text>

        {days.map(day => {
          const dateStr = format(day,'yyyy-MM-dd')
          const isToday = dateStr === todayStr
          return (
            <View key={dateStr} style={[s.dayCard, isToday && s.dayCardToday]}>
              <View style={s.dayHeader}>
                <View style={[s.dayBadge, isToday && s.dayBadgeToday]}>
                  <Text style={[s.dayName, isToday && {color:'#fff'}]}>{format(day,'EEE')}</Text>
                  <Text style={[s.dayNum, isToday && {color:'#fff'}]}>{format(day,'d')}</Text>
                </View>
              </View>
              <View style={s.slotsGrid}>
                {SLOTS.map(slot => {
                  const meal = getMeal(day, slot)
                  return (
                    <TouchableOpacity key={slot} style={s.slotCell}
                      onPress={()=>setEditing({date:dateStr,slot,value:meal})} activeOpacity={0.7}>
                      <Text style={s.slotEmoji}>{EMOJI[slot]}</Text>
                      <View style={s.slotContent}>
                        <Text style={s.slotName}>{slot.charAt(0).toUpperCase()+slot.slice(1)}</Text>
                        <Text style={[s.slotMeal, !meal && s.slotEmpty]} numberOfLines={1}>
                          {meal || 'Tap to add'}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  )
                })}
              </View>
            </View>
          )
        })}
      </ScrollView>

      {editing && (
        <EditModal
          visible
          {...editing}
          onClose={()=>setEditing(null)}
          onSave={val=>saveMeal(editing.date, editing.slot, val)}
        />
      )}
    </View>
  )
}

const s = StyleSheet.create({
  root:         { flex:1, backgroundColor:colors.bg },
  weekLabel:    { fontFamily:typography.serif, fontSize:typography.sizes.xl, color:colors.text,
                  marginBottom:spacing.md },
  dayCard:      { backgroundColor:colors.surface, borderRadius:radius.lg, marginBottom:spacing.md,
                  borderWidth:1, borderColor:colors.border, overflow:'hidden', ...shadows.sm },
  dayCardToday: { borderColor:colors.green, borderWidth:1.5 },
  dayHeader:    { padding:spacing.md, borderBottomWidth:1, borderBottomColor:colors.border },
  dayBadge:     { flexDirection:'row', alignItems:'baseline', gap:spacing.xs, alignSelf:'flex-start',
                  backgroundColor:colors.surface2, borderRadius:radius.full,
                  paddingVertical:4, paddingHorizontal:10 },
  dayBadgeToday:{ backgroundColor:colors.green },
  dayName:      { fontSize:typography.sizes.sm, fontWeight:typography.weights.medium, color:colors.text2 },
  dayNum:       { fontSize:typography.sizes.lg, fontWeight:typography.weights.medium, color:colors.text },
  slotsGrid:    { padding:spacing.xs },
  slotCell:     { flexDirection:'row', alignItems:'center', padding:spacing.sm,
                  borderBottomWidth:1, borderBottomColor:colors.border },
  slotEmoji:    { fontSize:18, marginRight:spacing.sm, width:28, textAlign:'center' },
  slotContent:  { flex:1 },
  slotName:     { fontSize:typography.sizes.xs, fontWeight:typography.weights.medium,
                  color:colors.text3, textTransform:'uppercase', letterSpacing:0.5 },
  slotMeal:     { fontSize:typography.sizes.base, color:colors.text, marginTop:1 },
  slotEmpty:    { color:colors.text3, fontStyle:'italic' },
})

const ms = StyleSheet.create({
  container:{ flex:1, backgroundColor:colors.bg },
  header:   { flexDirection:'row', alignItems:'center', justifyContent:'space-between',
               padding:spacing.lg, borderBottomWidth:1, borderBottomColor:colors.border,
               backgroundColor:colors.surface },
  cancel:   { fontSize:typography.sizes.base, color:colors.text2 },
  title:    { fontSize:typography.sizes.base, fontWeight:typography.weights.medium, color:colors.text },
  done:     { fontSize:typography.sizes.base, color:colors.green, fontWeight:typography.weights.medium },
  subtitle: { fontSize:typography.sizes.sm, color:colors.text2, marginBottom:spacing.md },
  input:    { fontSize:typography.sizes.lg, color:colors.text, borderWidth:1,
               borderColor:colors.borderStrong, borderRadius:radius.sm,
               padding:spacing.md, minHeight:100, textAlignVertical:'top' },
})
