from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("patient", "0003_assessmentreport_detailed_answers"),
    ]

    operations = [
        migrations.RemoveField(
            model_name="assessmentreport",
            name="detailed_answers",
        ),
        migrations.AddField(
            model_name="assessment",
            name="full_answers",
            field=models.JSONField(blank=True, null=True),
        ),
    ]
