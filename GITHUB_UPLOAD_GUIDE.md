# How to put this project on GitHub (using only the website)

You do **not** need Git or any command line. Just a browser.

## Step 1 – Unzip
1. Download **pos-system.zip**.
2. Right-click it → **Extract All** (Windows) or double-click it (Mac).
3. You now have a folder called **pos-system**. Open it. You should see:
   `backend`, `frontend`, `docs`, `README.md`, `GITHUB_UPLOAD_GUIDE.md`, `.gitignore`

## Step 2 – Create an empty repository
1. Go to https://github.com and log in.
2. Click the **+** at the top right → **New repository**.
3. Repository name: `pos-system` (or `multi-store-pos`).
4. Description: `Multi-store POS system – Spring Boot, React, Redux, MySQL`
5. Choose **Public** (so recruiters can see it).
6. **Do not** tick "Add a README file". Leave everything else as it is.
7. Click **Create repository**.

## Step 3 – Upload the files (two rounds)
GitHub's website accepts at most 100 files per upload, and this project has about 125,
so upload it in two rounds.

**Round 1 – backend**
1. On the new repository page, click the link **uploading an existing file**
   (or **Add file → Upload files**).
2. From the `pos-system` folder on your computer, **drag the whole `backend` folder** into the browser window.
   Use Chrome or Edge – they keep the folders inside it.
3. Wait until all files are listed.
4. At the bottom, in "Commit changes", type: `Add Spring Boot backend`
5. Click **Commit changes**.

**Round 2 – everything else**
1. Click **Add file → Upload files** again.
2. Drag in the **`frontend` folder**, the **`docs` folder**, **`README.md`** and **`GITHUB_UPLOAD_GUIDE.md`**.
3. Commit message: `Add React frontend and docs`
4. Click **Commit changes**.

> `.gitignore` starts with a dot, so it may be hidden on your computer. That's fine; it is optional.
> If you want it: **Add file → Create new file**, name it `.gitignore`, paste the contents of the file, and commit.

**Do not upload** a `node_modules`, `target` or `dist` folder if you ever see one – those are generated files.

## Step 4 – Check it
Open the repository main page. You should see the `backend`, `frontend` and `docs` folders,
and the README with screenshots shown below the file list.

## Step 5 – Make it look good on your profile
1. On the repository page, click the ⚙️ gear next to **About** (right side).
2. Add topics: `java`, `spring-boot`, `react`, `redux`, `mysql`, `jwt`, `pos`, `full-stack`.
3. Click **Save changes**.
4. Go to your GitHub profile → **Customize your pins** → tick this repository.

## Step 6 – Add it to the CV
Project line you can use:

> **POS Pro – Multi-Store Point of Sale (SaaS)** · Java, Spring Boot, Spring Security (JWT), JPA, MySQL, React, Redux Toolkit, Tailwind
> Built a multi-tenant POS platform with role-based dashboards for cashiers, branch managers and store owners; 13 REST modules covering
> products, branch-wise inventory with low-stock alerts, orders, refunds, customer loyalty points, shift reports and sales analytics.

## Making changes later
To edit a file: open it on GitHub → click the ✏️ pencil → change it → **Commit changes**.
To replace a file: **Add file → Upload files** and drop the new version with the same name in the same folder.
