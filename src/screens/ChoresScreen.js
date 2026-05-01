import { useState } from 'react'
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Modal,
  TextInput, ScrollView, Alert } from 'react-native'
import { useApp } from '../context/AppContext'
import { colors, spacing, radius, typography, shadows } from '../lib/theme'

function AddChoreModal({ visible, onClose, onAdd, members }) {
  const [form, setForm] = useState({ title:'', memberId:'', frequency:'daily', reward:5 })
  const set = (k,v) => setForm(f=>({...f,[k]:v}))

  const FREQS = ['daily','weekly','monthly']
  const REWARDS = [5,10,15,20]

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={ms.container}>
        <View style={ms.header}>
          <TouchableOpacity onPress={onClose}><Text style={ms.cancel}>Cancel</Text></TouchableOpacity>
          <Text style={ms.title}>New Chore</Text>
          <TouchableOpacity onPress={()=>{ if(!form.title.trim()) return Alert.alert('Missing','Enter a title'); onAdd(form); onClose(); setForm({title:'',memberId:'',frequency:'daily',reward:5}) }}>
            <Text style={ms.add}>Add</Text>
          </TouchableOpacity>
        </View>
        <ScrollView style={{flex:1,padding:spacing.lg}} keyboardShouldPersistTaps="handled">
          <TextInput style={ms.input} value={form.title} onChangeText={v=>set('title',v)}
            placeholder="e.g. Set the dinner table" autoFocus placeholderTextColor={colors.text3} />

          <Text style={ms.label}>Assign to</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom:spacing.lg}}>
            <TouchableOpacity onPress={()=>set('memberId','')}
              style={[ms.chip, form.memberId==='' && ms.chipActive]}>
              <Text style={[ms.chipText, form.memberId==='' && {color:'#fff'}]}>Anyone</Text>
            </TouchableOpacity>
            {members.map(m=>(
              <TouchableOpacity key={m.id} onPress={()=>set('memberId',m.id)}
                style={[ms.chip, form.memberId===m.id && {backgroundColor:m.color,borderColor:m.color}]}>
                <Text style={[ms.chipText, form.memberId===m.id && {color:'#fff'}]}>{m.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={ms.label}>Frequency</Text>
          <View style={{flexDirection:'row',gap:spacing.sm,marginBottom:spacing.lg}}>
            {FREQS.map(f=>(
              <TouchableOpacity key={f} onPress={()=>set('frequency',f)}
                style={[ms.chip, form.frequency===f && ms.chipActive]}>
                <Text style={[ms.chipText, form.frequency===f && {color:'#fff'}]}>{f.charAt(0).toUpperCase()+f.slice(1)}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={ms.label}>Stars ⭐</Text>
          <View style={{flexDirection:'row',gap:spacing.sm}}>
            {REWARDS.map(r=>(
              <TouchableOpacity key={r} onPress={()=>set('reward',r)}
                style={[ms.chip, form.reward===r && ms.chipActive]}>
                <Text style={[ms.chipText, form.reward===r && {color:'#fff'}]}>{r}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>
    </Modal>
  )
}

export default function ChoresScreen() {
  const { chores, members, toggleChore, addChore, getMemberById } = useApp()
  const [showModal, setShowModal] = useState(false)
  const [filter, setFilter] = useState('all')

  const filtered = chores.filter(c =>
    filter === 'all' ? true : filter === 'done' ? c.done : !c.done
  )

  const totalStars = chores.filter(c=>c.done).reduce((sum,c)=>sum+(c.reward||0),0)
  const pending    = chores.filter(c=>!c.done).length

  // Leaderboard
  const scores = members.map(m => ({
    ...m,
    stars: chores.filter(c=>c.memberId===m.id&&c.done).reduce((s,c)=>s+(c.reward||0),0),
    done:  chores.filter(c=>c.memberId===m.id&&c.done).length,
    total: chores.filter(c=>c.memberId===m.id).length,
  })).filter(m=>m.total>0).sort((a,b)=>b.stars-a.stars)

  return (
    <View style={s.root}>
      <FlatList
        data={filtered}
        keyExtractor={c=>c.id}
        contentContainerStyle={{padding:spacing.lg,paddingBottom:100}}
        ListHeaderComponent={() => (
          <View>
            {/* Stats row */}
            <View style={s.statsRow}>
              <View style={[s.statCard, {flex:1}]}>
                <Text style={s.statLabel}>Stars earned</Text>
                <Text style={s.statValue}>⭐ {totalStars}</Text>
              </View>
              <View style={[s.statCard, {flex:1}]}>
                <Text style={s.statLabel}>Pending</Text>
                <Text style={[s.statValue, {color: pending > 0 ? colors.amber : colors.green}]}>{pending}</Text>
              </View>
            </View>

            {/* Leaderboard */}
            {scores.length > 0 && (
              <View style={s.leaderboard}>
                <Text style={s.sectionTitle}>Leaderboard</Text>
                {scores.map((m,i) => (
                  <View key={m.id} style={s.leaderRow}>
                    <Text style={s.leaderRank}>{['🥇','🥈','🥉'][i]||`${i+1}`}</Text>
                    <View style={[s.avatar,{backgroundColor:m.bg}]}>
                      <Text style={[s.avatarText,{color:m.color}]}>{m.initials}</Text>
                    </View>
                    <View style={{flex:1}}>
                      <Text style={s.leaderName}>{m.name}</Text>
                      <Text style={s.leaderMeta}>{m.done}/{m.total} done</Text>
                    </View>
                    <Text style={s.leaderStars}>⭐ {m.stars}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Filter + add */}
            <View style={s.filterRow}>
              <View style={s.filterTabs}>
                {['all','pending','done'].map(f=>(
                  <TouchableOpacity key={f} onPress={()=>setFilter(f)}
                    style={[s.filterTab, filter===f && s.filterTabActive]}>
                    <Text style={[s.filterTabText, filter===f && s.filterTabTextActive]}>
                      {f.charAt(0).toUpperCase()+f.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TouchableOpacity onPress={()=>setShowModal(true)} style={s.addBtn}>
                <Text style={s.addBtnText}>+ Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={() => (
          <View style={s.emptyState}>
            <Text style={{fontSize:36,marginBottom:spacing.sm}}>✅</Text>
            <Text style={{color:colors.text3,fontSize:typography.sizes.base}}>
              {filter === 'done' ? 'None completed yet' : 'All done!'}
            </Text>
          </View>
        )}
        renderItem={({ item: chore }) => {
          const m = chore.memberId ? getMemberById(chore.memberId) : null
          return (
            <TouchableOpacity style={[s.choreCard, chore.done && s.choreCardDone]}
              onPress={()=>toggleChore(chore.id)} activeOpacity={0.75}>
              <View style={[s.checkbox, chore.done && s.checkboxDone]}>
                {chore.done && <Text style={{color:'#fff',fontSize:12,fontWeight:'700'}}>✓</Text>}
              </View>
              <View style={{flex:1}}>
                <Text style={[s.choreTitle, chore.done && s.choreTitleDone]}>{chore.title}</Text>
                <Text style={s.choreMeta}>{chore.frequency}</Text>
              </View>
              {m && (
                <View style={[s.memberBadge, {backgroundColor:m.bg}]}>
                  <Text style={[s.memberBadgeText,{color:m.color}]}>{m.initials}</Text>
                </View>
              )}
              <View style={s.starsBox}>
                <Text style={[s.starsText,{color:chore.done?colors.amber:colors.text3}]}>
                  {chore.done?'⭐':'☆'} {chore.reward}
                </Text>
              </View>
            </TouchableOpacity>
          )
        }}
      />
      <AddChoreModal visible={showModal} onClose={()=>setShowModal(false)}
        onAdd={addChore} members={members} />
    </View>
  )
}

const s = StyleSheet.create({
  root:         { flex:1, backgroundColor:colors.bg },
  statsRow:     { flexDirection:'row', gap:spacing.sm, marginBottom:spacing.md },
  statCard:     { backgroundColor:colors.surface, borderRadius:radius.md, padding:spacing.md,
                  borderWidth:1, borderColor:colors.border },
  statLabel:    { fontSize:typography.sizes.xs, color:colors.text3, marginBottom:4 },
  statValue:    { fontSize:typography.sizes.xl, fontWeight:typography.weights.medium, color:colors.text },
  leaderboard:  { backgroundColor:colors.surface, borderRadius:radius.md, padding:spacing.md,
                  borderWidth:1, borderColor:colors.border, marginBottom:spacing.md },
  sectionTitle: { fontFamily:typography.serif, fontSize:typography.sizes.lg, marginBottom:spacing.sm },
  leaderRow:    { flexDirection:'row', alignItems:'center', gap:spacing.sm, marginBottom:spacing.sm },
  leaderRank:   { width:24, textAlign:'center', fontSize:typography.sizes.base },
  avatar:       { width:32, height:32, borderRadius:16, alignItems:'center', justifyContent:'center' },
  avatarText:   { fontSize:typography.sizes.xs, fontWeight:typography.weights.medium },
  leaderName:   { fontSize:typography.sizes.base, fontWeight:typography.weights.medium, color:colors.text },
  leaderMeta:   { fontSize:typography.sizes.xs, color:colors.text3 },
  leaderStars:  { fontSize:typography.sizes.sm, fontWeight:typography.weights.medium, color:colors.amber },
  filterRow:    { flexDirection:'row', alignItems:'center', gap:spacing.sm, marginBottom:spacing.md },
  filterTabs:   { flex:1, flexDirection:'row', backgroundColor:colors.surface2, borderRadius:radius.sm, padding:3 },
  filterTab:    { flex:1, paddingVertical:6, borderRadius:radius.sm-2, alignItems:'center' },
  filterTabActive:{ backgroundColor:colors.surface, ...shadows.sm },
  filterTabText:{ fontSize:typography.sizes.xs, color:colors.text2 },
  filterTabTextActive:{ color:colors.text, fontWeight:typography.weights.medium },
  addBtn:       { backgroundColor:colors.green, borderRadius:radius.full, paddingVertical:6, paddingHorizontal:14 },
  addBtnText:   { color:'#fff', fontSize:typography.sizes.sm, fontWeight:typography.weights.medium },
  choreCard:    { flexDirection:'row', alignItems:'center', gap:spacing.md,
                  backgroundColor:colors.surface, borderRadius:radius.md, padding:spacing.md,
                  marginBottom:spacing.sm, borderWidth:1, borderColor:colors.border, ...shadows.sm },
  choreCardDone:{ opacity:0.6 },
  checkbox:     { width:22, height:22, borderRadius:6, borderWidth:2, borderColor:colors.borderStrong,
                  alignItems:'center', justifyContent:'center' },
  checkboxDone: { backgroundColor:colors.green, borderColor:colors.green },
  choreTitle:   { fontSize:typography.sizes.base, fontWeight:typography.weights.medium, color:colors.text, marginBottom:2 },
  choreTitleDone:{ textDecorationLine:'line-through', color:colors.text3 },
  choreMeta:    { fontSize:typography.sizes.xs, color:colors.text3 },
  memberBadge:  { width:30, height:30, borderRadius:15, alignItems:'center', justifyContent:'center' },
  memberBadgeText:{ fontSize:typography.sizes.xs, fontWeight:typography.weights.medium },
  starsBox:     { minWidth:40, alignItems:'flex-end' },
  starsText:    { fontSize:typography.sizes.sm, fontWeight:typography.weights.medium },
  emptyState:   { alignItems:'center', paddingVertical:spacing.xxl },
})

const ms = StyleSheet.create({
  container:{ flex:1, backgroundColor:colors.bg },
  header:   { flexDirection:'row', alignItems:'center', justifyContent:'space-between',
               padding:spacing.lg, borderBottomWidth:1, borderBottomColor:colors.border, backgroundColor:colors.surface },
  cancel:   { fontSize:typography.sizes.base, color:colors.text2 },
  title:    { fontSize:typography.sizes.base, fontWeight:typography.weights.medium },
  add:      { fontSize:typography.sizes.base, color:colors.green, fontWeight:typography.weights.medium },
  input:    { borderWidth:1, borderColor:colors.borderStrong, borderRadius:radius.sm,
               padding:spacing.md, fontSize:typography.sizes.lg, color:colors.text,
               backgroundColor:colors.surface, marginBottom:spacing.lg },
  label:    { fontSize:typography.sizes.sm, fontWeight:typography.weights.medium, color:colors.text2, marginBottom:spacing.sm },
  chip:     { borderWidth:1, borderColor:colors.borderStrong, borderRadius:radius.full,
               paddingVertical:6, paddingHorizontal:14, marginRight:spacing.sm, backgroundColor:colors.surface },
  chipActive:{ backgroundColor:colors.green, borderColor:colors.green },
  chipText: { fontSize:typography.sizes.sm, color:colors.text2 },
})
