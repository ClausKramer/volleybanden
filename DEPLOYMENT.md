# Deploying Corn Hole Ranking System to Azure

This guide covers multiple ways to deploy your corn hole ranking website to Azure.

## Option 1: Azure Static Web Apps (Recommended - FREE)

Azure Static Web Apps is the best option for this project. It's free and perfect for static websites.

### Prerequisites
- Azure account (create free at https://azure.microsoft.com/free/)
- Git installed (optional but recommended)

### Method A: Deploy via Azure Portal (Easiest)

1. **Prepare Your Files**
   - All files are already in: `D:\gh-ck\CornHoleRanking`
   - Required files: `index.html`, `styles.css`, `app.js`, `staticwebapp.config.json`

2. **Create a GitHub Repository** (if not already done)
   ```bash
   cd D:\gh-ck\CornHoleRanking
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/CornHoleRanking.git
   git push -u origin main
   ```

3. **Deploy from Azure Portal**
   - Go to https://portal.azure.com
   - Click "Create a resource"
   - Search for "Static Web App"
   - Click "Create"
   - Fill in details:
     - **Subscription**: Select your subscription
     - **Resource Group**: Create new or use existing
     - **Name**: `cornhole-ranking` (or your choice)
     - **Region**: Choose closest to you
     - **Deployment source**: GitHub
     - Sign in to GitHub when prompted
     - Select your repository and branch (`main`)
     - **Build Presets**: Custom
     - **App location**: `/`
     - **Api location**: Leave empty
     - **Output location**: Leave empty
   - Click "Review + Create"
   - Click "Create"

4. **Wait for Deployment**
   - Azure will automatically build and deploy
   - Takes 2-5 minutes
   - You'll get a URL like: `https://cornhole-ranking.azurestaticapps.net`

### Method B: Deploy via VS Code (Alternative)

1. **Install Azure Static Web Apps Extension**
   - Open VS Code
   - Install "Azure Static Web Apps" extension

2. **Deploy**
   - Open your project folder in VS Code
   - Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac)
   - Type "Azure Static Web Apps: Create Static Web App"
   - Follow the prompts
   - Select your subscription
   - Enter app name
   - Select region
   - Choose "Custom" for build preset
   - App location: `/`
   - Leave API and output locations empty

### Method C: Deploy via Azure CLI

```bash
# Login to Azure
az login

# Create resource group
az group create --name cornhole-rg --location eastus

# Create static web app
az staticwebapp create \
  --name cornhole-ranking \
  --resource-group cornhole-rg \
  --source https://github.com/YOUR-USERNAME/CornHoleRanking \
  --location eastus \
  --branch main \
  --app-location "/" \
  --login-with-github
```

---

## Option 2: Azure App Service (Pay-as-you-go)

If you prefer Azure App Service instead:

### Via Azure Portal

1. **Zip Your Files**
   - Select all files: `index.html`, `styles.css`, `app.js`, `web.config`
   - Create a ZIP file (e.g., `cornhole-ranking.zip`)

2. **Create App Service**
   - Go to https://portal.azure.com
   - Click "Create a resource"
   - Search for "Web App"
   - Click "Create"
   - Fill in:
     - **Subscription**: Your subscription
     - **Resource Group**: Create new
     - **Name**: `cornhole-ranking` (must be globally unique)
     - **Publish**: Code
     - **Runtime stack**: .NET 6 or Node 18
     - **Operating System**: Windows
     - **Region**: Choose closest
     - **App Service Plan**: Choose Free F1 or Basic B1
   - Click "Review + Create"
   - Click "Create"

3. **Deploy Files**
   - Go to your new App Service
   - In left menu, click "Deployment Center"
   - Choose "Local Git" or "FTPS" or "Zip Deploy"

   **For Zip Deploy:**
   - Use Azure CLI:
   ```bash
   az webapp deployment source config-zip \
     --resource-group YOUR-RESOURCE-GROUP \
     --name cornhole-ranking \
     --src cornhole-ranking.zip
   ```

4. **Access Your Site**
   - URL will be: `https://cornhole-ranking.azurewebsites.net`

---

## Option 3: Azure Storage Static Website (Very Cheap)

For the cheapest option:

### Via Azure Portal

1. **Create Storage Account**
   - Go to https://portal.azure.com
   - Click "Create a resource"
   - Search for "Storage account"
   - Click "Create"
   - Fill in details:
     - **Resource Group**: Create new
     - **Storage account name**: `cornholeranking` (must be unique)
     - **Region**: Choose closest
     - **Performance**: Standard
     - **Redundancy**: LRS (cheapest)
   - Click "Review + Create"
   - Click "Create"

2. **Enable Static Website**
   - Go to your storage account
   - In left menu, under "Data management", click "Static website"
   - Click "Enabled"
   - **Index document name**: `index.html`
   - **Error document path**: `index.html`
   - Click "Save"
   - Note the **Primary endpoint** URL

3. **Upload Files**
   - In left menu, click "Containers"
   - Click on "$web" container
   - Click "Upload"
   - Upload all your files:
     - `index.html`
     - `styles.css`
     - `app.js`
   - Click "Upload"

4. **Access Your Site**
   - Use the Primary endpoint URL from step 2
   - Example: `https://cornholeranking.z13.web.core.windows.net`

### Via Azure CLI

```bash
# Create storage account
az storage account create \
  --name cornholeranking \
  --resource-group cornhole-rg \
  --location eastus \
  --sku Standard_LRS

# Enable static website
az storage blob service-properties update \
  --account-name cornholeranking \
  --static-website \
  --index-document index.html \
  --404-document index.html

# Upload files
az storage blob upload-batch \
  --account-name cornholeranking \
  --source . \
  --destination '$web'

# Get URL
az storage account show \
  --name cornholeranking \
  --resource-group cornhole-rg \
  --query "primaryEndpoints.web" \
  --output tsv
```

---

## Cost Comparison

| Option | Cost | Best For |
|--------|------|----------|
| **Static Web Apps** | **FREE** (with limits) | **Recommended - perfect for this project** |
| Storage Static Website | ~$0.01-0.05/month | Cheapest paid option |
| App Service Free Tier | FREE (limited features) | Testing |
| App Service Basic | ~$13/month | Production with more features |

---

## Custom Domain Setup (Optional)

### For Static Web Apps:
1. Go to your Static Web App in Azure Portal
2. Click "Custom domains" in left menu
3. Click "Add"
4. Enter your domain name
5. Add DNS records as instructed
6. Click "Validate"

### For Storage Static Website:
1. Go to your Storage Account
2. Click "Custom domain" in left menu
3. Enter your domain name
4. Create CNAME record in your DNS provider pointing to the blob endpoint
5. Click "Save"

---

## Recommended: Azure Static Web Apps

For this project, I strongly recommend **Azure Static Web Apps** because:

- ✅ **Completely FREE** for small projects
- ✅ Automatic HTTPS
- ✅ Global CDN included
- ✅ Easy GitHub integration
- ✅ Automatic deployments on git push
- ✅ Free custom domain support
- ✅ No server management needed

---

## Quick Start (Fastest Method)

If you just want to get it live in 5 minutes:

1. **Push to GitHub:**
   ```bash
   cd D:\gh-ck\CornHoleRanking
   git init
   git add .
   git commit -m "Initial commit"
   gh repo create CornHoleRanking --public --source=. --remote=origin --push
   ```

2. **Deploy:**
   - Go to https://portal.azure.com
   - Create Static Web App
   - Connect to GitHub repo
   - Wait 3 minutes
   - Done! 🎉

---

## Troubleshooting

**Issue**: Data not persisting after deployment
- **Solution**: This is normal - localStorage is browser-based. Each user's data is stored in their own browser.

**Issue**: Site not loading
- **Solution**: Check that `index.html` is in the root directory

**Issue**: 404 errors
- **Solution**: Ensure `staticwebapp.config.json` or `web.config` is deployed

**Issue**: GitHub action failing
- **Solution**: Check the Actions tab in GitHub for error details

---

## Need Help?

- Azure Static Web Apps docs: https://docs.microsoft.com/azure/static-web-apps/
- Azure support: https://portal.azure.com (click "?" in top right)
