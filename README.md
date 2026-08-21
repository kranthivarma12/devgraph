 # DevGraph — Quick Start

Open **PowerShell** in the project folder:

```powershell
cd "C:\Users\KRANTHI VARMA\Downloads\devgraph"
```

## 1. Install dependencies

```powershell
npm install
```

## 2. Configure `.env`

 

```env
COGNODB_URI=your-cognodb-uri
COGNODB_USERNAME=your-username
COGNODB_PASSWORD=your-password
 
AI_PROVIDER=gemini
PORT=3000
```

## 3. Seed the database

Run once:

```powershell
npm run seed
```

Expected:

```text
🎉 CognoDB seed completed successfully.
```

## 4. Check TypeScript

```powershell
npx tsc --noEmit
```

## 5. Launch the application

```powershell
npm run dev
```

Open:

```text
http://localhost:3000
```

## 6. Check database health

Open another PowerShell window:

```powershell
Invoke-RestMethod http://localhost:3000/api/health
```

Expected:

```text
status   : connected
database : CognoDB
```

## If port 3000 is already in use

```powershell
taskkill /F /IM node.exe
```

Then restart:

```powershell
npm run dev
```

## Production

```powershell
npm run build
npm run start
```

**Note:** For normal development, only `npm run dev` is required.
