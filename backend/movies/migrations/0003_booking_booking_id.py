
import uuid
from django.db import migrations, models


def generate_booking_ids(apps, schema_editor):
    Booking = apps.get_model('movies', 'Booking')
    database = schema_editor.connection.alias

    bookings = Booking.objects.using(database).filter(
        booking_id__isnull=True
    )

    for booking in bookings.iterator():
        booking.booking_id = uuid.uuid4()
        booking.save(update_fields=['booking_id'])


class Migration(migrations.Migration):

    dependencies = [
        ('movies', '0002_alter_booking_seats_booked'),
    ]

    operations = [
        migrations.AddField(
            model_name='booking',
            name='booking_id',
            field=models.UUIDField(
                null=True,
                blank=True,
                editable=False
            ),
        ),

        migrations.RunPython(
            generate_booking_ids,
            migrations.RunPython.noop
        ),

        migrations.AlterField(
            model_name='booking',
            name='booking_id',
            field=models.UUIDField(
                default=uuid.uuid4,
                unique=True,
                editable=False
            ),
        ),
    ]
