import { useState, useEffect, useRef, useCallback } from 'react'
import * as Notifications from 'expo-notifications'
import * as Device from 'expo-device'
import Constants from 'expo-constants'
import { Platform } from 'react-native'
import { supabase, isConfigured } from '../lib/supabase'

// How notifications are displayed when the app is in the foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge:  true,
  }),
})

export function usePushNotifications(userId, familyId) {
  const [expoPushToken, setExpoPushToken] = useState(null)
  const [permission, setPermission] = useState('undetermined')
  const notifListener = useRef()
  const responseListener = useRef()

  const register = useCallback(async () => {
    if (!Device.isDevice) {
      console.log('Push notifications require a physical device')
      return null
    }

    // Request permissions
    const { status: existingStatus } = await Notifications.getPermissionsAsync()
    let finalStatus = existingStatus

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync()
      finalStatus = status
    }

    setPermission(finalStatus)
    if (finalStatus !== 'granted') return null

    // Android: create notification channel
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('flock-default', {
        name: 'Kin Notifications',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#1D9E75',
      })
      await Notifications.setNotificationChannelAsync('flock-reminders', {
        name: 'Event Reminders',
        importance: Notifications.AndroidImportance.HIGH,
        sound: 'default',
      })
    }

    // Get the Expo push token
    const projectId = Constants.expoConfig?.extra?.eas?.projectId
    const tokenData = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined
    )
    const token = tokenData.data
    setExpoPushToken(token)

    // Store the token in Supabase so the server can send targeted pushes
    if (isConfigured && userId && familyId && token) {
      await supabase.from('expo_push_tokens').upsert({
        user_id:    userId,
        family_id:  familyId,
        token,
        platform:   Platform.OS,
        device_name: Device.deviceName || Device.modelName || 'Mobile Device',
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id,token' })
    }

    return token
  }, [userId, familyId])

  useEffect(() => {
    if (userId && familyId) register()

    // Handle notifications received while app is open
    notifListener.current = Notifications.addNotificationReceivedListener(notification => {
      console.log('Notification received:', notification.request.content.title)
    })

    // Handle tapping a notification
    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      const { url } = response.notification.request.content.data || {}
      // Navigation handled by deep link or app state
      console.log('Notification tapped, data:', response.notification.request.content.data)
    })

    return () => {
      Notifications.removeNotificationSubscription(notifListener.current)
      Notifications.removeNotificationSubscription(responseListener.current)
    }
  }, [userId, familyId, register])

  // Schedule a local notification (for offline reminders)
  const scheduleLocal = useCallback(async ({ title, body, date, data = {} }) => {
    await Notifications.scheduleNotificationAsync({
      content: { title, body, data, sound: true },
      trigger: { date, channelId: 'flock-reminders' },
    })
  }, [])

  const cancelAll = useCallback(() => Notifications.cancelAllScheduledNotificationsAsync(), [])

  return { expoPushToken, permission, register, scheduleLocal, cancelAll }
}
