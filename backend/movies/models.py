from django.db import models
from django.conf import settings
import uuid
# Create your models here.

class Theatre(models.Model):
    name = models.CharField(max_length=150)
    city = models.CharField(max_length=100)
    address = models.TextField()

    def __str__(self):
        return f"{self.name} - {self.city}"
    
class Screen(models.Model):
    theatre=models.ForeignKey(
        Theatre,
        on_delete=models.CASCADE,
        related_name='screens'
    )
    name=models.CharField(max_length=100)
    total_seats=models.PositiveIntegerField()
    def __str__(self):
        return f"{self.theatre.name}-{self.name}"

class Movie(models.Model):
    title = models.CharField(max_length=100)
    description = models.TextField()
    release_date = models.DateField()
    duration = models.PositiveIntegerField()
    cast = models.TextField()
    rating = models.DecimalField(max_digits=3, decimal_places=1)
    language = models.CharField(max_length=50)
    screensallocated = models.ManyToManyField(
        Screen,
        related_name="movies",
        blank=True
    )

    def __str__(self):
        return self.title

class Showtime(models.Model):
    movie=models.ForeignKey(
        Movie,
        on_delete=models.CASCADE,
        related_name='showtimes'
    )
    screen=models.ForeignKey(
        Screen,
        on_delete=models.CASCADE,
        related_name='showtimes'
    )
    start_time=models.DateTimeField()
    ticket_price=models.DecimalField(max_digits=6,decimal_places=2)
    def __str__(self):
        return f"{self.movie.title} at {self.screen.name} on {self.start_time}"

class Booking(models.Model):
    STATUS_CHOICES = [
        ('booked', 'Booked'),
        ('pending', 'Pending'),
        ('cancelled', 'Cancelled'),
    ]
    booking_id=models.UUIDField(
        default=uuid.uuid4,
        unique=True,
        editable=False
    )
    user=models.ForeignKey(
        settings.AUTH_USER_MODEL,   
        on_delete=models.CASCADE,
        related_name='bookings'
    )
    showtime=models.ForeignKey(
        Showtime,
        on_delete=models.CASCADE,
        related_name='bookings'
    )
    seats_booked=models.JSONField()
    total_price=models.DecimalField(max_digits=8,decimal_places=2)
    status=models.CharField(max_length=20,choices=STATUS_CHOICES,default='pending')
    booked_at=models.DateField(auto_now_add=True)
    def __str__(self):
        return f"Booking {self.id} - {self.user.email}"