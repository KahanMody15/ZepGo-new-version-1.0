import { Injectable, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { RideBookingRecord } from './rider-booking.types';

@Injectable({ providedIn: 'root' })
export class RealtimeService implements OnDestroy {
  private socket: Socket | null = null;

  private readonly rideCreatedSubject = new Subject<RideBookingRecord>();
  private readonly rideUpdatedSubject = new Subject<RideBookingRecord>();
  private readonly rideGpsSubject = new Subject<RideBookingRecord>();
  private readonly connectedSubject = new Subject<boolean>();

  readonly rideCreated$ = this.rideCreatedSubject.asObservable();
  readonly rideUpdated$ = this.rideUpdatedSubject.asObservable();
  readonly rideGps$ = this.rideGpsSubject.asObservable();
  readonly connected$ = this.connectedSubject.asObservable();

  isConnected = false;

  connect(): void {
    if (this.socket) return;

    try {
      this.socket = io('/', {
        path: '/socket.io',
        transports: ['websocket', 'polling'],
        reconnectionAttempts: 5
      });

      this.socket.on('connect', () => {
        this.isConnected = true;
        this.connectedSubject.next(true);
      });

      this.socket.on('disconnect', () => {
        this.isConnected = false;
        this.connectedSubject.next(false);
      });

      this.socket.on('connect_error', () => {
        this.isConnected = false;
        this.connectedSubject.next(false);
      });

      this.socket.on('ride:created', (ride: RideBookingRecord) => {
        this.rideCreatedSubject.next(ride);
      });

      this.socket.on('ride:updated', (ride: RideBookingRecord) => {
        this.rideUpdatedSubject.next(ride);
      });

      this.socket.on('ride:gps', (ride: RideBookingRecord) => {
        this.rideGpsSubject.next(ride);
      });
    } catch {
      this.isConnected = false;
    }
  }

  subscribeToRide(rideId: string): void {
    this.connect();
    this.socket?.emit('ride:subscribe', rideId);
  }

  unsubscribeFromRide(rideId: string): void {
    this.socket?.emit('ride:unsubscribe', rideId);
  }

  ngOnDestroy(): void {
    this.socket?.disconnect();
    this.socket = null;
  }
}
