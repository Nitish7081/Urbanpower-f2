import React, { useCallback, useEffect, useState } from 'react';
import { View, StyleSheet, SafeAreaView, FlatList, ListRenderItem, Alert, TouchableOpacity, ActivityIndicator, RefreshControl, Text } from 'react-native';
import { Calendar, CheckCircle2 } from 'lucide-react-native';
import { Typography } from '../../components/Typography';
import { Header } from '../../components/Header';
import { Colors, Spacing, BorderRadius, Shadows } from '../../constants/Theme';
import { useBookingStore, Booking } from '../../store/useBookingStore';
import { useAuthStore } from '../../store/useAuthStore';
import { Button } from '../../components/Button';

const BookingItem = React.memo(({ item, onCancel }: { item: Booking; onCancel: (id: string) => void }) => {
  const isCancellable = item.status === 'Pending' || item.status === 'Confirmed' || item.status === 'Booked' as any;

  return (
    <View style={styles.bookingCard}>
      <View style={styles.cardHeader}>
        <View style={styles.statusBadge}>
          <CheckCircle2 color={Colors.light.success} size={14} />
          <Typography variant="caption" color={Colors.light.success} weight="600" style={{ marginLeft: 4 }}>
            {item.status}
          </Typography>
        </View>
        <Typography variant="body2" color={Colors.light.textSecondary}>
          {item.date}
        </Typography>
      </View>
      <Typography variant="body1" weight="600" style={{ marginTop: Spacing.sm }}>
        {item.title}
      </Typography>
      {item.subtitle && (
        <Typography variant="tiny" color={Colors.light.textSecondary}>
          {item.subtitle}
        </Typography>
      )}
      <View style={styles.cardFooter}>
        <Typography variant="body2" color={Colors.light.textSecondary}>
          Booking ID: {item.id}
        </Typography>
        <Typography variant="body1" weight="700">
          ₹{item.price}
        </Typography>
      </View>
      {isCancellable && (
        <TouchableOpacity style={styles.cancelButton} onPress={() => onCancel(item.id)}>
          <Typography variant="body2" color={Colors.light.error} weight="600">
            Cancel Booking
          </Typography>
        </TouchableOpacity>
      )}
    </View>
  );
});

export default function BookingsScreen() {
  const { user } = useAuthStore();
  const { bookings, cancelBooking, fetchUserBookings, isLoading, error } = useBookingStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user?.id) {
      fetchUserBookings(user.id);
    } else {
      fetchUserBookings(1); // fallback
    }
  }, [user?.id, fetchUserBookings]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchUserBookings(user?.id || 1);
    setRefreshing(false);
  }, [user?.id, fetchUserBookings]);

  const handleCancel = useCallback((id: string) => {
    Alert.alert(
      "Cancel Booking",
      "Are you sure you want to cancel this booking?",
      [
        { text: "No", style: "cancel" },
        { text: "Yes, Cancel", style: "destructive", onPress: () => cancelBooking(id) }
      ]
    );
  }, [cancelBooking]);

  const renderItem: ListRenderItem<Booking> = useCallback(({ item }) => (
    <BookingItem item={item} onCancel={handleCancel} />
  ), [handleCancel]);

  const keyExtractor = useCallback((item: Booking) => item.id.toString(), []);

  if (isLoading && bookings.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Header title="My Bookings" />
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color={Colors.light.primary} />
          <Typography variant="body1" style={{marginTop: 16}}>Loading bookings...</Typography>
        </View>
      </SafeAreaView>
    );
  }

  if (error && bookings.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Header title="My Bookings" />
        <View style={styles.emptyContainer}>
          <Typography variant="h4" color="red">Failed to load bookings</Typography>
          <Typography variant="body2">{error}</Typography>
          <Button title="Retry" onPress={() => fetchUserBookings(user?.id || 1)} style={{marginTop: 16}} />
        </View>
      </SafeAreaView>
    );
  }

  if (!bookings || bookings.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Header title="My Bookings" />
        <View style={styles.emptyContainer}>
          <Calendar color={Colors.light.border} size={80} />
          <Typography variant="h3" weight="600" style={{ marginTop: Spacing.xl }}>
            No bookings yet
          </Typography>
          <Typography variant="body1" color={Colors.light.textSecondary} style={{ marginTop: Spacing.sm, textAlign: 'center' }}>
            You haven't booked any services yet.
          </Typography>
          <Button title="Refresh" onPress={onRefresh} style={{marginTop: 20}} variant="secondary" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="My Bookings" />
      {error && (
        <View style={{backgroundColor: 'red', padding: 8}}>
          <Text style={{color: 'white', textAlign: 'center'}}>{error}</Text>
        </View>
      )}
      <FlatList
        data={bookings}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        initialNumToRender={10}
        windowSize={5}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.light.primary}
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.light.surface },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  listContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  bookingCard: {
    backgroundColor: Colors.light.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
    ...Shadows.light.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.md,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.light.borderLight,
  },
  cancelButton: {
    marginTop: Spacing.md,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
});