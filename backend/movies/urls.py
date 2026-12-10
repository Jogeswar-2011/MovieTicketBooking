from django.urls import path
from .views import (MovieListView,MovieCreateView,
    MovieDetailView,
    TheatreListView,
    TheatreCreateView,
    ScreenCreateView,
    ShowtimeListView,
    ShowtimeCreateView,
    BookingCreateView,
    AdminBookingListView,
    MyBookingListView,
    ScreenListView,
    MovieDetail,
    BookedSeatsView
)

urlpatterns=[
    path('movies/', MovieListView.as_view()),
    path('movies/add/', MovieCreateView.as_view()),
    path('movies/<int:pk>/', MovieDetailView.as_view()),
    path('movie/<int:pk>/',MovieDetail.as_view()),
    path(
    'showtimes/<int:showtime_id>/booked-seats/',
    BookedSeatsView.as_view()
),
    # Theatres
    path('theatres/', TheatreListView.as_view()),
    path('theatres/add/', TheatreCreateView.as_view()),

    # Screens
    path('screens/add/', ScreenCreateView.as_view()),
    path('screens/',ScreenListView.as_view()),

    # Showtimes
    path('showtimes/', ShowtimeListView.as_view()),
    path('showtimes/add/', ShowtimeCreateView.as_view()),

    # Bookings
    path('bookings/create/', BookingCreateView.as_view()),
    path('bookings/my/', MyBookingListView.as_view()),
    path('bookings/admin/', AdminBookingListView.as_view()),

]