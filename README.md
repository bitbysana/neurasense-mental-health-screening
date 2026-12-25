# NeuraSense: AI-Powered Mental Health Screening Platform

Final Year Project. A patient describes how they feel in plain words, a fine-tuned RoBERTa model suggests the most fitting standard questionnaire, the platform scores it, and a verified psychiatrist reviews the result.

> **Screening aid, not a diagnosis.** NeuraSense does not replace a qualified professional. Its suggestions can be wrong. If you or someone near you is in danger, contact a local emergency service or crisis helpline right away.

## Features

**Patients**

- Sign up, complete a profile and an optional family history
- Chat with the screening assistant and get a matching questionnaire
- Take the test, see the score and severity band, and keep a history
- Message the assigned doctor, request a live session and upload a payment proof
- Download the PDF report after the doctor has reviewed it

**Psychiatrists**

- Professional profile with licence documents, verified by an admin
- List of linked patients with their assessments and family history
- Review an assessment, write a summary and recommendations, and generate the PDF report
- Chat, and live session handling: confirm a time, set the fee, share the meeting link

**Safety and privacy**

- Crisis phrases in English and Roman Urdu are checked before the model runs and always get a crisis response
- Patients can only open their own records, doctors only those of their linked patients
- Uploaded documents and reports are served through signed links that expire

## Screening model

The model is `roberta-base`, fine-tuned to route a message to one of eight scales.

| Scale | Screens for | Scale | Screens for |
| --- | --- | --- | --- |
| PHQ-9 | Depression | PCL-5 | Post-traumatic stress |
| GAD-7 | Anxiety | OCI-R | Obsessive-compulsive symptoms |
| PSS | Stress | ASRS | ADHD |
| ISI | Insomnia | MDQ | Bipolar spectrum |

Results on the held-out test set (951 texts), taken from `research/neurasense_triage_training.ipynb`:

| Model | Accuracy | Weighted F1 | Macro F1 |
| --- | --- | --- | --- |
| TF-IDF + logistic regression (baseline) | 0.71 | 0.7125 | 0.3402 |
| RoBERTa | 0.75 | 0.7778 | 0.6065 |
| RoBERTa with a 0.65 multiplier for PHQ-9 (used by the app) | 0.76 | 0.7846 | 0.6116 |

Results change a little from run to run. Training again with the same notebook code on a laptop CPU gave 0.72 accuracy, 0.7527 weighted F1 and 0.5732 macro F1 with the multiplier.

Predictions below a confidence of 0.35 are treated as uncertain, and the assistant asks for more detail.

**Known limits**

- The three data files (`train_v1.csv`, `val_v1.csv` and `test_v1.csv`) quote real people, so they are not in this repository.
- The data is 6,195 public texts from r/ADHD and CounselChat plus a few written anchor sentences. Train, validation and test share no text cluster (4244 / 1000 / 951).
- Labels come from keyword rules and post topics, not from clinicians.
- The test set has only 3 ISI and 4 OCI-R examples and no MDQ example, so the scores for these scales say little.
- The model was trained on English text.
- The model always picks one of the eight scales. It has no "none of these" class, so an unrelated sentence can still get a confident match. A psychiatrist should review every result.

The other two notebooks are side experiments on the public `dair-ai/emotion` dataset. They test how stable predictions stay when 180 sentences are paraphrased with an AI assistant, for DistilBERT and for a TF-IDF model.

## Tech stack

- **Backend:** Django 4.2, Django REST Framework, Simple JWT, drf-spectacular, xhtml2pdf, SQLite
- **Model:** PyTorch, Hugging Face Transformers
- **Frontend:** React 19, TypeScript, Vite, SCSS, Bootstrap

## Getting started

Tested with Python 3.13 and Node.js 20.19.

### 1. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install torch==2.16.0 --index-url https://download.pytorch.org/whl/cpu
pip install -r requirements.txt

cp .env.example .env
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Set your own `DJANGO_SECRET_KEY` and `SIGNING_KEY` in `.env`. The API runs on `http://localhost:8000`, its documentation on `/api/swagger-docs/`.

### 2. Model weights

The trained weights are larger than GitHub allows and are not in this repository. Train the model with `research/neurasense_triage_training.ipynb`, whose last cell saves it, and copy the folder to:

```
backend/apps/symptoms/neurasense_roberta_triage/
```

It must contain `config.json`, `model.safetensors` and the tokenizer files. Set `TRIAGE_MODEL_DIR` in `.env` to use another location. Without the weights everything else works, and the chatbot answers with a clear 503 message.

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`.

### 4. Verify a doctor

New doctors must be verified before patients are linked to them. Open `/admin/`, choose the psychiatrist profile and tick **Is verified**.

### Tests

```bash
cd backend
python manage.py test
```

The model tests use a tiny random model. They check the wiring, not the accuracy.

## Project structure

```
backend/
  apps/core/          custom user model
  apps/patient/       profiles, assessments, reports, chat, live sessions
  apps/symptoms/      questionnaires, scoring, chatbot
    services/         model loading, crisis screening, scoring
  config/             settings, permissions, authentication, utilities
  templates/doctor/   PDF report
frontend/
  src/pages/          screens
  src/components/     shared parts
  src/repositories/   API calls
research/             training notebook and experiments
```
