from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("patient", "0008_contactmessage"),
    ]

    operations = [
        migrations.AlterField(
            model_name="assessment",
            name="result_level",
            field=models.CharField(
                help_text="Severity band of the submitted questionnaire", max_length=255
            ),
        ),
    ]
