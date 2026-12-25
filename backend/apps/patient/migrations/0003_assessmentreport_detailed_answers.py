from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("patient", "0002_assessment_chat_message_livesession_assessmentreport"),
    ]

    operations = [
        migrations.AddField(
            model_name="assessmentreport",
            name="detailed_answers",
            field=models.JSONField(blank=True, null=True),
        ),
    ]
