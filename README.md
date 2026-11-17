# VYRA
### AI-Based Health Insurance Claim Fraud Detection and Risk Assessment System

VYRA is a machine learning-based healthcare fraud detection and risk assessment system designed to identify potentially fraudulent healthcare providers using historical insurance claim data.

The system combines provider-level feature engineering, imbalance-aware machine learning, risk classification and explainable AI. It provides a web interface for submitting assessments, viewing model predictions, examining influential features and reviewing previously saved assessments.

VYRA uses a tuned CatBoost classifier for fraud detection, SHAP for model explanations, FastAPI for backend services, PostgreSQL for persistent storage and React with TypeScript for the frontend.

The application runs locally on macOS and Windows.

## 1. Features

- Provider-level healthcare fraud prediction
- Fraud-risk scoring on a 0–100 scale
- Low, medium and high risk classification
- Tuned CatBoost prediction model
- SHAP-based feature explanations
- Manual provider assessment using engineered features
- CSV import for preprocessed provider data
- Assessment history stored in PostgreSQL
- Search and filtering of saved assessments
- Model performance visualization
- Research model comparison interface
- Responsive frontend for desktop, laptop, tablet and mobile screens
- Input validation and API error handling

Risk classifications indicate model-derived assessment priorities. They do not establish confirmed fraudulent activity.

The model's output score is not a calibrated probability of fraud.

## 2. Technology Stack

| Component | Technology |
|---|---|
| Programming language | Python 3.11 |
| Machine learning | CatBoost, scikit-learn |
| Explainable AI | SHAP |
| Data processing | Pandas, NumPy |
| Backend | FastAPI |
| API server | Uvicorn |
| Database | PostgreSQL |
| Database integration | SQLAlchemy, psycopg |
| Frontend | React 19 |
| Frontend language | TypeScript |
| Build tool | Vite 8 |
| Interface icons | Lucide React |
| Research environment | Jupyter Notebook |
| Backend testing | Pytest |
| Version control | Git |
| Supported development systems | macOS and Windows |

The Python dependencies are recorded in `requirements.txt`.

The frontend dependencies are recorded in `frontend/package.json` and `frontend/package-lock.json`.

## 3. System Architecture

VYRA follows a three-layer architecture consisting of a frontend, backend and database.

```text
                  USER
                    |
                    v
             React Frontend
             TypeScript + Vite
                    |
                    | HTTP / JSON
                    v
              FastAPI Backend
                    |
        +-----------+-----------+
        |                       |
        v                       v
  Model Inference          PostgreSQL
        |                  Database
        v                       |
  Tuned CatBoost                |
        |                       |
        v                       |
  Risk Assessment               |
        |                       |
        v                       |
  SHAP Explanation              |
        |                       |
        +-----------+-----------+
                    |
                    v
             API Response
                    |
                    v
          Assessment Dashboard
```

The frontend communicates with FastAPI through REST endpoints.

The backend validates incoming features, performs model inference, generates risk assessments and SHAP explanations, and saves assessment records in PostgreSQL.

## 4. Machine Learning Workflow

The machine learning development process includes:

1. Dataset collection and integration
2. Data cleaning and preprocessing
3. Provider-level feature engineering
4. Exploratory data analysis
5. Class-imbalance analysis and handling
6. Training multiple machine learning models
7. Model comparison and feature selection
8. Hyperparameter optimization
9. Classification threshold analysis
10. Final model evaluation
11. SHAP explainability
12. Risk assessment and application integration

### Dataset

The project uses a publicly available Medicare provider fraud dataset containing:

- Inpatient claim records
- Outpatient claim records
- Beneficiary information
- Provider-level fraud labels

The source datasets are combined to construct provider-level records for machine learning.

### Processed Dataset

| Description | Value |
|---|---:|
| Total providers | 5,410 |
| Fraudulent providers | 506 |
| Non-fraudulent providers | 4,904 |
| Fraud percentage | 9.35% |
| Non-fraud percentage | 90.65% |
| Selected model features | 48 |

The dataset is imbalanced, making fraud-class recall, precision, F1 score and PR-AUC important evaluation measures.

### Data Splitting

| Dataset | Records |
|---|---:|
| Training | 3,462 |
| Validation | 866 |
| Testing | 1,082 |

The recorded split follows a 64:16:20 distribution.

Class-imbalance handling techniques and alternative model configurations were examined during the research process.

## 5. Final Prediction Model

The selected model is a tuned CatBoost classifier trained using 48 engineered provider-level features.

### Model Configuration

| Parameter | Value |
|---|---|
| Algorithm | Tuned CatBoost |
| Prediction type | Binary classification |
| Input level | Provider |
| Feature count | 48 |
| Classification threshold | 0.22 |
| Explainability method | SHAP |

The selected classification threshold is used to determine the binary prediction.

### Final Model Performance

The recorded held-out test results are:

| Evaluation Metric | Result |
|---|---:|
| Accuracy | 91.13% |
| Precision | 51.59% |
| Recall | 80.20% |
| F1 Score | 62.79% |
| ROC-AUC | 95.68% |
| PR-AUC | 73.36% |

These values represent the recorded evaluation of the selected model, not performance guarantees on future data.

The final prediction model is stored at:

```text
models/final_fraud_detection_model.pkl
```

Associated configuration and feature schema files are stored in the `models/` directory.

The final model is loaded by the FastAPI backend for inference.

## 6. Explainable AI

VYRA uses SHAP to explain the contribution of individual features to model predictions.

The explainability component provides:

- Feature-level SHAP contributions
- Identification of influential provider characteristics
- Positive and negative contributions to the model output
- Visual explanations for individual assessments
- Recorded global feature-importance results

Positive and negative SHAP values describe contributions to the model's raw output. They should not be interpreted directly as changes in fraud probability.

Research explanation artifacts are available in:

```text
results/explainability/
```

## 7. Risk Assessment

VYRA generates a numerical risk score and assigns a risk category.

The supported categories are:

- Low risk
- Medium risk
- High risk

The risk assessment is intended to prioritize providers for further review.

A high-risk classification does not confirm fraud, and a low-risk classification does not guarantee that a provider is legitimate.

Risk-scoring configuration is stored in:

```text
models/risk_scoring_config.json
```

## 8. Project Structure

```text
health-insurance-fraud-detection/
|
|-- backend/
|   |-- tests/
|   |   |-- __init__.py
|   |   |-- test_api.py
|   |   `-- test_database_api.py
|   |-- __init__.py
|   |-- database.py
|   |-- db_models.py
|   |-- main.py
|   `-- model_service.py
|
|-- data/
|   |-- raw/
|   |   `-- Original Medicare dataset files
|   `-- processed/
|       |-- splits/
|       |   |-- X_train.csv
|       |   |-- X_val.csv
|       |   |-- X_test.csv
|       |   |-- y_train.csv
|       |   |-- y_val.csv
|       |   |-- y_test.csv
|       |   |-- X_train_scaled.csv
|       |   |-- X_val_scaled.csv
|       |   |-- X_test_scaled.csv
|       |   |-- X_train_smote.csv
|       |   `-- y_train_smote.csv
|       |-- feature_columns.json
|       |-- provider_fraud_features.csv
|       |-- provider_fraud_features_eda.csv
|       `-- standard_scaler.pkl
|
|-- frontend/
|   |-- public/
|   |   |-- research/
|   |   |   |-- model_comparison_results.csv
|   |   |   `-- split_comparison.csv
|   |   `-- favicon.svg
|   |-- src/
|   |   |-- components/
|   |   |   |-- assessment/
|   |   |   |   `-- AssessmentInsights.tsx
|   |   |   |-- layout/
|   |   |   |   |-- PremiumHeader.tsx
|   |   |   |   `-- PremiumFooter.tsx
|   |   |   `-- research/
|   |   |       `-- ResearchLaboratory.tsx
|   |   |-- pages/
|   |   |   |-- LandingPageV2.tsx
|   |   |   |-- ResearchLandingContent.tsx
|   |   |   |-- WorkspacePage.tsx
|   |   |   `-- NewAssessmentPage.tsx
|   |   |-- styles/
|   |   |   |-- landing.css
|   |   |   |-- premium-shell.css
|   |   |   |-- footer-finish.css
|   |   |   |-- research-v2.css
|   |   |   |-- workspace-v2.css
|   |   |   |-- assessment.css
|   |   |   |-- assessment-insights.css
|   |   |   `-- responsive.css
|   |   |-- App.tsx
|   |   |-- App.css
|   |   |-- index.css
|   |   `-- main.tsx
|   |-- .gitignore
|   |-- eslint.config.js
|   |-- index.html
|   |-- package.json
|   |-- package-lock.json
|   |-- tsconfig.json
|   |-- tsconfig.app.json
|   |-- tsconfig.node.json
|   `-- vite.config.ts
|
|-- models/
|   |-- catboost_model.pkl
|   |-- catboost_balanced_model.pkl
|   |-- xgboost_smote_model.pkl
|   |-- final_fraud_detection_model.pkl
|   |-- feature_schema.json
|   |-- final_model_config.json
|   `-- risk_scoring_config.json
|
|-- notebooks/
|   |-- 01_dataset_understanding.ipynb
|   |-- 02_eda_feature_analysis.ipynb
|   |-- 03_preprocessing_imbalance.ipynb
|   |-- 04_model_training.ipynb
|   |-- 05_model_tuning_evaluation.ipynb
|   |-- 05A_feature_importance_selection.ipynb
|   |-- 05B_split_comparison.ipynb
|   `-- 06_explainability_risk_scoring.ipynb
|
|-- results/
|   |-- explainability/
|   |-- split_comparison/
|   |-- model_comparison_results.csv
|   |-- final_model_test_results.csv
|   |-- tuned_model_validation_results.csv
|   |-- threshold_optimization_results.csv
|   `-- Additional research and evaluation CSV files
|
|-- .gitignore
|-- .env
|-- requirements.txt
`-- README.md
```

The `.env` file is local configuration and must not be committed to Git.

Some locally generated files and ignored directories may not appear in a fresh clone.

## 9. Prerequisites

Install the following software before setting up the project:

| Software | Requirement |
|---|---|
| Python | 3.11 |
| Node.js | Version compatible with Vite 8 |
| npm | Installed with Node.js |
| PostgreSQL | 17 recommended |
| Git | Current supported version |
| VS Code | Optional |

Python 3.11 is the development version used for the verified backend.

For Vite 8, use a supported Node.js release meeting the project's engine requirements. Node.js 22.12 or later is a suitable baseline.

Official websites:

- Python: https://www.python.org/downloads/
- Node.js: https://nodejs.org/
- PostgreSQL: https://www.postgresql.org/download/
- Git: https://git-scm.com/
- VS Code: https://code.visualstudio.com/

## 10. Clone the Repository

Open a terminal and run:

```bash
git clone <YOUR_PRIVATE_REPOSITORY_URL>
```

Navigate to the cloned directory:

```bash
cd health-insurance-fraud-detection
```

Replace the placeholder with the actual private repository URL.

If the repository is private, GitHub authentication and repository access are required.

Before proceeding, confirm that the necessary trained model and processed data artifacts are available.

## 11. macOS Setup

The following instructions apply to macOS, including Apple Silicon systems.

### 11.1 Create a Python Virtual Environment

From the project root:

```bash
python3.11 -m venv .venv
```

Activate it:

```bash
source .venv/bin/activate
```

Confirm the Python version:

```bash
python --version
```

Expected major and minor version:

```text
Python 3.11
```

### 11.2 Install Python Dependencies

```bash
python -m pip install -r requirements.txt
```

Check dependency compatibility:

```bash
python -m pip check
```

### 11.3 Install Frontend Dependencies

```bash
cd frontend
npm ci
```

Return to the project root:

```bash
cd ..
```

`npm ci` installs the dependencies recorded in `package-lock.json`.

### 11.4 Configure PostgreSQL

The verified development environment uses PostgreSQL 17 on port `5433`.

If PostgreSQL 17 was installed using Homebrew, start the local cluster with:

```bash
pg_ctl -D /opt/homebrew/var/postgresql@17 -o "-p 5433" start
```

This command applies to the Homebrew data directory used during development. Other installations may use a different directory.

If PostgreSQL is already running on the correct port, do not start another instance.

Check the server:

```bash
pg_isready -h 127.0.0.1 -p 5433
```

The expected result is that the server is accepting connections.

### 11.5 Create the Database

Connect using a PostgreSQL administrator account:

```bash
psql -h 127.0.0.1 -p 5433 -U <ADMIN_USER> -d postgres
```

Within `psql`, create the application role:

```sql
CREATE ROLE health_fraud_app WITH LOGIN;
```

Set its password interactively:

```text
\password health_fraud_app
```

Create the database:

```sql
CREATE DATABASE health_fraud_db OWNER health_fraud_app;
```

Exit:

```text
\q
```

If the role or database already exists, do not recreate it.

## 12. Windows Setup

The application uses the same frontend, backend, model and database architecture on Windows.

Windows setup should use the same dependency versions and database configuration as macOS.

The application was developed and tested on macOS. A complete fresh-clone Windows test remains necessary before Windows compatibility can be considered verified.

### 12.1 Install Python

Install Python 3.11 from the official Python website.

During installation, enable the option to add Python to PATH.

Open PowerShell in the project root.

Check the installation:

```powershell
py -3.11 --version
```

### 12.2 Create a Virtual Environment

```powershell
py -3.11 -m venv .venv
```

Activate it:

```powershell
.\.venv\Scripts\Activate.ps1
```

If PowerShell prevents activation, use a Command Prompt terminal instead:

```cmd
.venv\Scripts\activate.bat
```

Activation only changes the current terminal session.

### 12.3 Install Python Dependencies

```powershell
python -m pip install -r requirements.txt
```

Check dependencies:

```powershell
python -m pip check
```

Some Python packages contain compiled extensions. If a dependency cannot be installed, verify that the installed Python version and system architecture have compatible package builds.

Do not substitute arbitrary package versions without checking compatibility.

### 12.4 Install Frontend Dependencies

```powershell
cd frontend
npm ci
cd ..
```

### 12.5 Configure PostgreSQL

Install PostgreSQL 17 using the official Windows installer.

The development configuration uses port `5433`.

If PostgreSQL was installed with the default port `5432`, change the server's `port` setting in `postgresql.conf` to:

```text
port = 5433
```

Restart the PostgreSQL Windows service after changing the port.

Alternatively, use an existing PostgreSQL installation configured on port `5433`.

The database port must match the local `.env` configuration.

Connect using an administrator account through SQL Shell (`psql`) or another PostgreSQL client.

Create the application role:

```sql
CREATE ROLE health_fraud_app WITH LOGIN;
```

Set its password through the `psql` password command:

```text
\password health_fraud_app
```

Create the database:

```sql
CREATE DATABASE health_fraud_db OWNER health_fraud_app;
```

Ensure that the application role can connect to its database.

## 13. Environment Configuration

Create a `.env` file in the project root.

The backend loads its database configuration from this file.

```dotenv
DB_HOST=127.0.0.1
DB_PORT=5433
DB_NAME=health_fraud_db
DB_USER=health_fraud_app
DB_PASSWORD=YOUR_DATABASE_PASSWORD
```

Replace `YOUR_DATABASE_PASSWORD` with the password assigned to the PostgreSQL application role.

Use the same settings on macOS and Windows unless the local database configuration differs.

Do not add quotation marks around ordinary values unless required by the actual value and supported by the environment loader.

Do not commit `.env` to Git.

The `.env` file is intentionally not included in the repository.

## 14. Initialize Database Tables

After activating the Python virtual environment and configuring `.env`, run this command from the project root.

The command is identical on macOS and Windows.

```bash
python -c "from backend.database import Base, engine; import backend.db_models; Base.metadata.create_all(bind=engine); print('Database tables initialized successfully')"
```

This creates the SQLAlchemy-defined tables if they do not already exist.

Verify the connection if initialization fails.

The application stores provider assessments, prediction results, risk scores and explanation data through its database models.

## 15. Running the Application

Three components are required:

1. PostgreSQL database server
2. FastAPI backend
3. React frontend

Keep the backend and frontend running in separate terminal windows.

### 15.1 Start PostgreSQL

Ensure PostgreSQL is running on port `5433`.

On the verified macOS Homebrew installation:

```bash
pg_ctl -D /opt/homebrew/var/postgresql@17 -o "-p 5433" start
```

On Windows, start the installed PostgreSQL service through Windows Services or the PostgreSQL installation's service management tools.

### 15.2 Start FastAPI on macOS

From the project root:

```bash
source .venv/bin/activate
```

Start the backend:

```bash
python -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

### 15.3 Start FastAPI on Windows

From the project root:

```powershell
.\.venv\Scripts\Activate.ps1
```

Start the backend:

```powershell
python -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

If using Command Prompt, activate the environment with the corresponding `.bat` script.

The backend must be started from the repository root so that imports such as `backend.main` resolve correctly.

### 15.4 Start React on macOS or Windows

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Start Vite:

```bash
npm run dev
```

The development frontend is configured to use:

```text
http://127.0.0.1:5173
```

Vite forwards `/api` requests to FastAPI running at:

```text
http://127.0.0.1:8000
```

### 15.5 Open the Application

| Page | URL |
|---|---|
| VYRA website | http://127.0.0.1:5173/ |
| Workspace | http://127.0.0.1:5173/workspace |
| New assessment | http://127.0.0.1:5173/workspace/new-assessment |
| FastAPI documentation | http://127.0.0.1:8000/docs |
| FastAPI health check | http://127.0.0.1:8000/api/health |

The frontend must be able to communicate with FastAPI, and FastAPI must be able to connect to PostgreSQL.

## 16. Application Workflow

### Provider Assessment

1. Open the VYRA website.
2. Navigate to the workspace.
3. Select the new assessment option.
4. Enter the provider identifier.
5. Supply the required engineered features manually or import supported processed CSV data.
6. Submit the assessment.
7. The frontend sends the assessment request to FastAPI.
8. FastAPI validates the input against the model's feature schema.
9. The selected CatBoost model generates a prediction.
10. The backend calculates the risk score and category.
11. SHAP generates feature contributions.
12. The assessment is saved in PostgreSQL.
13. The result can be reviewed through the workspace.

The prediction API expects the trained model's engineered feature inputs. Raw Medicare claim tables are not directly interchangeable with the processed feature schema.

### Assessment History

The workspace retrieves recent assessment records from PostgreSQL.

Users can:

- View recent assessments
- Search by provider or assessment identifier
- Filter by risk category
- Open an assessment's details
- Inspect saved SHAP feature contributions
- Refresh the displayed records

The current workspace retrieves up to 100 recent assessments for its history display.

## 17. API Endpoints

The FastAPI backend provides these application endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Backend root |
| GET | `/api/health` | Check backend and model status |
| GET | `/api/model-info` | Retrieve model metadata and feature schema |
| POST | `/api/predict` | Generate a fraud prediction |
| POST | `/api/assessments` | Create and save a provider assessment |
| GET | `/api/assessments` | Retrieve assessment history |
| GET | `/docs` | Interactive API documentation |

Additional prediction explanation and individual-record retrieval endpoints are documented in FastAPI's generated OpenAPI interface.

Use:

```text
http://127.0.0.1:8000/docs
```

to inspect the exact request schemas, response structures and available endpoints.

## 18. Research Notebooks

The notebooks document the research and experimentation workflow.

| Notebook | Purpose |
|---|---|
| `01_dataset_understanding.ipynb` | Dataset inspection |
| `02_eda_feature_analysis.ipynb` | Exploratory data analysis |
| `03_preprocessing_imbalance.ipynb` | Preprocessing and class imbalance |
| `04_model_training.ipynb` | Model training and comparison |
| `05_model_tuning_evaluation.ipynb` | Model tuning and evaluation |
| `05A_feature_importance_selection.ipynb` | Feature importance and selection |
| `05B_split_comparison.ipynb` | Dataset split comparison |
| `06_explainability_risk_scoring.ipynb` | SHAP and risk scoring |

The notebooks preserve the recorded research process.

The FastAPI application loads the saved final model and does not retrain models during ordinary assessments.

## 19. Research Results

The `results/` directory contains recorded artifacts from model development and evaluation.

Examples include:

- Model comparison results
- Final model test results
- Validation results
- Threshold optimization results
- Feature importance comparisons
- Feature selection results
- Dataset split comparisons
- Confusion matrix
- False-positive and false-negative analysis
- SHAP importance results
- Risk category assessment results

The research frontend reads its model comparison data from:

```text
frontend/public/research/model_comparison_results.csv
frontend/public/research/split_comparison.csv
```

These files are separate from the saved inference model.

## 20. Testing

### Backend Tests

Activate the Python virtual environment and run from the project root:

```bash
python -m pytest backend/tests -v
```

The backend test suite covers:

- Root and health endpoints
- Model metadata
- Fraud prediction
- Prediction consistency
- Feature validation
- Invalid input types
- SHAP explanations
- Assessment creation
- Assessment retrieval
- Assessment history
- Database record consistency
- Invalid identifiers and parameters

The latest verified backend test result was:

```text
21 passed
```

Database API tests use a separate test database.

### Test Database

The development test database is:

```text
health_fraud_test_db
```

Create it using a PostgreSQL administrator if it does not exist:

```sql
CREATE DATABASE health_fraud_test_db OWNER health_fraud_app;
```

Run the test suite only against its intended test configuration.

Do not point destructive or cleanup-oriented tests at the main application database.

### Frontend Linting

From the frontend directory:

```bash
npm run lint
```

### Production Build Check

```bash
npm run build
```

The build verifies TypeScript compilation and generates Vite output in `frontend/dist/`.

### Frontend Preview

After a successful build:

```bash
npm run preview
```

The preview command serves the built frontend. The application's API configuration must still be suitable for the preview environment if backend features are being tested.

### Manual Functional Testing

Verify these workflows in a browser:

1. Website navigation
2. Workspace loading
3. Provider assessment submission
4. Risk score and classification
5. SHAP explanation display
6. PostgreSQL assessment history
7. Search and risk filtering
8. Refresh behaviour
9. Invalid or missing input handling
10. Backend connection failure display
11. Responsive layouts at different viewport widths

Passing automated tests does not replace browser-based integration testing.

## 21. Cross-Platform Compatibility

VYRA is designed around cross-platform application components.

The frontend uses React, TypeScript and browser-based rendering.

The backend uses Python and FastAPI.

PostgreSQL supports macOS and Windows installations.

### macOS

The verified development environment uses:

- Apple Silicon Mac
- Python 3.11
- PostgreSQL 17
- VS Code
- Node.js and npm

### Windows

The intended Windows environment uses:

- Python 3.11
- PostgreSQL 17
- Node.js and npm
- PowerShell or Command Prompt
- A compatible web browser

The same application source code is intended to run on both systems.

Differences primarily concern:

- Python virtual environment activation
- PostgreSQL installation and service management
- Filesystem paths
- Shell commands
- Compiled Python package compatibility

Windows execution must be validated using a fresh clone and its installed dependency versions.

## 22. Troubleshooting

### Python Module Not Found

If Python cannot import the `backend` package, confirm that the command is being executed from the project root.

Correct:

```bash
python -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

### PostgreSQL Connection Refused

Verify that PostgreSQL is running and listening on the configured port.

```bash
pg_isready -h 127.0.0.1 -p 5433
```

If the command is unavailable, use PostgreSQL's installed client tools or verify the server through a PostgreSQL client.

Check `DB_HOST` and `DB_PORT` in `.env`.

### PostgreSQL Role Does Not Exist

Confirm the application role was created:

```sql
CREATE ROLE health_fraud_app WITH LOGIN;
```

Set a password for the role and confirm that `.env` contains the matching credentials.

### Database Does Not Exist

Create the database using an administrator account:

```sql
CREATE DATABASE health_fraud_db OWNER health_fraud_app;
```

### Database Table Does Not Exist

Initialize the SQLAlchemy models from the project root:

```bash
python -c "from backend.database import Base, engine; import backend.db_models; Base.metadata.create_all(bind=engine); print('Database tables initialized successfully')"
```

### Backend Runs but Frontend Shows Offline

Confirm that FastAPI is running on port `8000`.

Open:

```text
http://127.0.0.1:8000/api/health
```

Check that the model loads successfully.

Verify that Vite's API proxy points to the correct backend address.

### Model File Not Found

Check that this file exists:

```text
models/final_fraud_detection_model.pkl
```

Also verify the model configuration and feature schema files.

The application requires the saved model artifact to perform inference.

### Frontend Dependencies Missing

From `frontend/`:

```bash
npm ci
```

Then:

```bash
npm run dev
```

### Frontend Build Failure

Check TypeScript and ESLint separately:

```bash
npm run lint
npm run build
```

Resolve reported source or dependency errors before continuing.

### Port Already in Use

Make sure another instance of FastAPI or Vite is not already running.

The development configuration uses fixed ports:

```text
FastAPI: 8000
Vite:    5173
PostgreSQL: 5433
```

### Windows Virtual Environment Activation Fails

Use Command Prompt with:

```cmd
.venv\Scripts\activate.bat
```

Alternatively, invoke the environment's Python executable directly:

```powershell
.\.venv\Scripts\python.exe -m pytest backend/tests -v
```

### Dependency Installation Failure

Verify Python and Node.js versions.

For Python, run:

```bash
python --version
python -m pip check
```

For Node.js:

```bash
node --version
npm --version
```

Install dependencies using the repository's recorded dependency files rather than manually selecting untested versions.

## 23. Repository and File Management

Git is used for source version control.

The repository contains the application source, dependency manifests, research notebooks, configurations and relevant research artifacts.

The `.gitignore` files exclude local or generated items such as:

- Python virtual environments
- Environment secrets
- Python caches
- Node.js dependencies
- Frontend build outputs
- Temporary logs
- Editor-specific settings
- Original raw datasets

The original raw datasets are stored locally and are not included in the repository.

Generated CatBoost training logs are excluded from version control.

A fresh clone may therefore require locally prepared input data or saved research artifacts that are intentionally not tracked.

### Git Workflow

From the project root:

```bash
git status
```

Stage the intended files:

```bash
git add README.md
```

Commit:

```bash
git commit -m "Finalize VYRA project README"
```

Push to the main branch:

```bash
git push origin main
```

Never commit database passwords, `.env` files or private credentials.

## 24. Limitations

VYRA has the following limitations:

- Predictions depend on patterns learned from the available Medicare provider dataset.
- The trained model uses engineered provider-level features rather than unrestricted raw claim inputs.
- Fraud classifications represent statistical predictions, not verified fraud findings.
- Model scores are not calibrated probabilities of fraudulent activity.
- Model performance on new healthcare systems or datasets may differ from the recorded test results.
- The application does not continuously retrain its model.
- The current system operates using locally configured services.
- Windows fresh-clone compatibility has not yet been fully validated.

## 25. Intended Use

VYRA is intended for research, experimentation and decision-support applications involving healthcare insurance fraud detection.

The application can help users investigate suspicious provider-level patterns, examine model explanations and prioritize cases for further analysis.

It should not be used as the sole basis for financial penalties, claim rejection or allegations of fraudulent activity.

## 26. Conclusion

VYRA integrates imbalance-aware machine learning, provider-level fraud detection, risk assessment and explainable AI into a unified application.

The system combines the recorded research workflow with a FastAPI prediction backend, PostgreSQL assessment storage and a React-based interface.

Its primary purpose is to support interpretable fraud-risk assessment and informed review of potentially suspicious healthcare provider activity.