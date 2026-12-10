from django.db import transaction
from rest_framework.exceptions import APIException
from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from django.utils import timezone
from .models import Movie, Theatre, Screen, Showtime, Booking
from rest_framework.views import APIView
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .serializers import (
    MovieSerializer,
    TheatreSerializer,
    ScreenSerializer,
    ShowtimeSerializer,
    BookingSerializer
)


# Get already booked seats for a particular showtime
class BookedSeatsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, showtime_id):
        showtime = get_object_or_404(
            Showtime,
            id=showtime_id
        )

        bookings = Booking.objects.filter(
            showtime=showtime,
            status__in=['booked', 'pending']
        )

        booked_seats = set()

        for booking in bookings:
            booked_seats.update(booking.seats_booked)

        return Response({
            "showtime_id": showtime.id,
            "booked_seats": sorted(booked_seats)
        })

# ---------------- MOVIES ----------------

# Anyone can view movies
class MovieListView(generics.ListAPIView):
    serializer_class = MovieSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        city = self.request.query_params.get('city')

        queryset = Movie.objects.all()

        if city:
            queryset = queryset.filter(
                showtimes__screen__theatre__city__iexact=city,
                showtimes__start_time__gte=timezone.now()
            ).distinct()

        return queryset


# Admin can add movies
class MovieCreateView(generics.CreateAPIView):
    queryset = Movie.objects.all()
    serializer_class = MovieSerializer
    permission_classes = [IsAdminUser]


# Admin can update or delete movies
class MovieDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Movie.objects.all()
    serializer_class = MovieSerializer
    permission_classes = [IsAdminUser]

class MovieDetail(generics.RetrieveAPIView):
    queryset=Movie.objects.all()
    serializer_class=MovieSerializer
    permission_classes=[IsAuthenticated]


# ---------------- THEATRES ----------------

# Anyone can view theatres
class TheatreListView(generics.ListAPIView):
    queryset = Theatre.objects.all()
    serializer_class = TheatreSerializer
    permission_classes = [AllowAny]


# Admin can add theatres
class TheatreCreateView(generics.CreateAPIView):
    queryset = Theatre.objects.all()
    serializer_class = TheatreSerializer
    permission_classes = [IsAdminUser]


# ---------------- SCREENS ----------------

# Admin can add screens
class ScreenCreateView(generics.CreateAPIView):
    queryset = Screen.objects.all()
    serializer_class = ScreenSerializer
    permission_classes = [IsAdminUser]


# ---------------- SHOWTIMES ----------------

# Anyone can view showtimes
class ShowtimeListView(generics.ListAPIView):
    queryset = Showtime.objects.all()
    serializer_class = ShowtimeSerializer
    permission_classes = [AllowAny]


# Admin can add showtimes
class ShowtimeCreateView(generics.CreateAPIView):
    queryset = Showtime.objects.all()
    serializer_class = ShowtimeSerializer
    permission_classes = [IsAdminUser]


# ---------------- BOOKINGS ----------------
class SeatAlreadyBooked(APIException):
    status_code=409
    default_detail="Some selected seats are already booked"
    default_code="seat_already_booked"

# Logged-in users can create bookings
class BookingCreateView(generics.CreateAPIView):
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]
    @transaction.atomic
    def perform_create(self, serializer):
        showtime=serializer.validated_data['showtime']
        locked_showtime=Showtime.objects.select_for_update().get(
            id=showtime.id
        )
        existing_bookings=Booking.objects.filter(
            showtime=locked_showtime,
            status__in=['booked','pending']
        )
        booked_seats=set()
        for booking in existing_bookings:
            booked_seats.update(booking.seats_booked)
        requested_seats=set(serializer.validated_data['seats_booked'])
        unavailable_seats=requested_seats.intersection(
            booked_seats
        )
        if unavailable_seats:
            raise SeatAlreadyBooked({
                "message":"Some seats area already booked.",
                "unavailable_seats":list(unavailable_seats)
            })
        
        serializer.save(
            user=self.request.user,
            showtime=locked_showtime,
            status='booked'
        )
class ScreenListView(generics.ListAPIView):
    queryset=Screen.objects.select_related('theatre').all()
    serializer_class=ScreenSerializer
    permission_classes=[AllowAny]

# Logged-in users can view their own bookings
class MyBookingListView(generics.ListAPIView):
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]
    def get_queryset(self):
        return Booking.objects.filter(user=self.request.user)


from django.utils.dateparse import parse_date
from .serializers import DailyBookingSerializer


class AdminBookingListView(generics.ListAPIView):
    serializer_class = DailyBookingSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        queryset = Booking.objects.select_related(
            'user',
            'showtime__movie',
            'showtime__screen__theatre'
        ).order_by('booked_at')

        # Filter by exact date
        selected_date = self.request.query_params.get('date')

        if selected_date:
            parsed_date = parse_date(selected_date)

            if not parsed_date:
                from rest_framework.exceptions import ValidationError
                raise ValidationError({
                    'date': 'Use YYYY-MM-DD format.'
                })

            queryset = queryset.filter(booked_at__date=parsed_date)

        # Filter by date range
        start_date = self.request.query_params.get('start_date')
        end_date = self.request.query_params.get('end_date')

        if start_date:
            parsed_start = parse_date(start_date)
            if not parsed_start:
                from rest_framework.exceptions import ValidationError
                raise ValidationError({'start_date': 'Use YYYY-MM-DD format.'})
            queryset = queryset.filter(booked_at__date__gte=parsed_start)

        if end_date:
            parsed_end = parse_date(end_date)
            if not parsed_end:
                from rest_framework.exceptions import ValidationError
                raise ValidationError({'end_date': 'Use YYYY-MM-DD format.'})
            queryset = queryset.filter(booked_at__date__lte=parsed_end)

        # Filter by movie
        movie_id = self.request.query_params.get('movie')
        if movie_id:
            queryset = queryset.filter(showtime__movie_id=movie_id)

        # Filter by booking status
        status = self.request.query_params.get('status')
        if status:
            queryset = queryset.filter(status=status)

        # Search customer
        search = self.request.query_params.get('search')
        if search:
            from django.db.models import Q

            queryset = queryset.filter(
                Q(user__name__icontains=search) |
                Q(user__email__icontains=search)
            )

        return queryset
