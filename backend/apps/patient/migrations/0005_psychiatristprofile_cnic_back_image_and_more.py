from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("patient", "0004_remove_assessmentreport_detailed_answers_and_more"),
    ]

    operations = [
        migrations.AddField(
            model_name="psychiatristprofile",
            name="cnic_back_image",
            field=models.ImageField(blank=True, null=True, upload_to="doctors/legal_docs/cnic/"),
        ),
        migrations.AddField(
            model_name="psychiatristprofile",
            name="cnic_front_image",
            field=models.ImageField(blank=True, null=True, upload_to="doctors/legal_docs/cnic/"),
        ),
        migrations.AddField(
            model_name="psychiatristprofile",
            name="cnic_number",
            field=models.CharField(
                blank=True, help_text="National ID (CNIC)", max_length=15, null=True
            ),
        ),
        migrations.AddField(
            model_name="psychiatristprofile",
            name="degree_certificate",
            field=models.ImageField(blank=True, null=True, upload_to="doctors/legal_docs/degrees/"),
        ),
        migrations.AddField(
            model_name="psychiatristprofile",
            name="medical_license_doc",
            field=models.ImageField(blank=True, null=True, upload_to="doctors/legal_docs/license/"),
        ),
        migrations.AddField(
            model_name="psychiatristprofile",
            name="verification_reference_number",
            field=models.CharField(
                blank=True,
                help_text="Government / Council verification number",
                max_length=100,
                null=True,
            ),
        ),
    ]
