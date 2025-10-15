# 🧩 KOD 2.0

### Environment Details
- **Angular version:** 11.2.19  
- **Node version:** 16.20.2  
- **Yarn version:** 1.14  

---

## 🚀 Getting Started

After cloning the repository:

```bash
yarn install
```

To start the application:

```bash
yarn start
```

---

## 🖥️ Application Prompts

### Select a Branding
```
Select a branding -
> golden
> ellis
> ...
```

### Select an Environment
```
Select an environment -
> dev   - KSC v1.4
> qa    - KSC v1.3
> prod  - KSC v1
```

### What Do You Want To Do
```
What do you want to do - ...
> serve  - run locally at http://localhost:4200
> build  - build KOD2 inside /dist
> sync   - upload build to dev/qa environments
> upload - upload assets to Koin S3 bucket
```

---

## 🧠 Notes
- Make sure you have the correct Node and Yarn versions installed.  
- For deployment and sync actions, ensure you have the required permissions and credentials configured. We use "koin" as a profile in AWS

---

📄 **Author:** Koin
