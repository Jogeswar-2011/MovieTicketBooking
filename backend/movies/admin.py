
from django.contrib import admin
from .models import Movie, Theatre, Screen, Showtime, Booking


@admin.register(Movie)
class MovieAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'release_date', 'duration')
    search_fields = ('title', 'cast')
    list_filter = ('release_date',)


@admin.register(Theatre)
class TheatreAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'city')
    search_fields = ('name', 'city')


@admin.register(Screen)
class ScreenAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'theatre', 'total_seats')


@admin.register(Showtime)
class ShowtimeAdmin(admin.ModelAdmin):
    list_display = ('id', 'movie', 'screen', 'start_time', 'ticket_price')
    list_filter = ('start_time',)


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'showtime', 'total_price', 'status', 'booked_at')
    list_filter = ('status', 'booked_at')
    search_fields = ('user__email',)
