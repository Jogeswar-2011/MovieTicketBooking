from .models import Movie,Booking,Showtime,Screen,Theatre
from rest_framework import serializers

class TheatreSerializer(serializers.ModelSerializer):
    class Meta:
        model=Theatre
        fields='__all__'

class ScreenSerializer(serializers.ModelSerializer):
    class Meta:
        model = Screen
        fields = '__all__'


class MovieSerializer(serializers.ModelSerializer):
    class Meta:
        model = Movie
        fields = '__all__'


class ShowtimeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Showtime
        fields = '__all__'

class BookingSerializer(serializers.ModelSerializer):
    user=serializers.StringRelatedField(read_only=True)
    class Meta:
        model=Booking
        fields="__all__"
        read_only_fields=['user','booked_at']
    def validate_seats_booked(self, value):
        if not isinstance(value, list) or not value:
            raise serializers.ValidationError(
                "Select at least one seat."
            )

        if not all(isinstance(seat, str) and seat.strip() for seat in value):
            raise serializers.ValidationError(
                "Invalid seat names."
            )

        if len(value) != len(set(value)):
            raise serializers.ValidationError(
                "Duplicate seats are not allowed."
            )

        return value

 

class DailyBookingSerializer(serializers.ModelSerializer):

    customer_name = serializers.CharField(
        source='user.name',
        read_only=True
    )

    customer_email = serializers.CharField(
        source='user.email',
        read_only=True
    )

    movie_name = serializers.CharField(
        source='showtime.movie.title',
        read_only=True
    )

    show_time = serializers.DateTimeField(
        source='showtime.start_time',
        read_only=True
    )

    screen_name = serializers.CharField(
        source='showtime.screen.name',
        read_only=True
    )

    theatre_name = serializers.CharField(
        source='showtime.screen.theatre.name',
        read_only=True
    )

    seats = serializers.JSONField(
        source='seats_booked',
        read_only=True
    )

    total_amount = serializers.DecimalField(
        source='total_price',
        max_digits=8,
        decimal_places=2,
        read_only=True
    )

    class Meta:
        model = Booking
        fields = [
            'id',
            'customer_name',
            'customer_email',
            'movie_name',
            'show_time',
            'theatre_name',
            'screen_name',
            'seats',
            'total_amount',
            'status',
            'booked_at'
        ]
