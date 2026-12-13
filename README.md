# Simple Node.js Docker App — Jenkins Deployment

A minimal Node.js app served from Docker. This repository ships a declarative
`Jenkinsfile` that builds, tests, and deploys the app in a Jenkins pipeline.

## Project layout

| File | Purpose |
| --- | --- |
| `server.js` | HTTP server that responds with a greeting on port `3000` |
| `server.test.js` | Test run by `node --test` |
| `package.json` | Scripts: `npm start`, `npm test` |
| `Dockerfile` | `node:20-alpine` image build |
| `Jenkinsfile` | Build / Test / Deploy pipeline |

## Prerequisites

On the Jenkins agent that runs the pipeline:

- **Docker** installed and the `jenkins` user able to run it (member of the
  `docker` group, or `sudo` configured).
- **Node.js is not required on the host** — the Build and Test stages run inside
  a `node:20-alpine` container. The agent only needs Docker with the
  `docker` pipeline plugin available.
- Jenkins plugins: **Pipeline**, **Docker Pipeline**, **Git** (plus the
  Git plugin for SCM checkout).

> `docker rm -f` in the Deploy stage wipes any existing container named
> `simple-node-docker` before starting the new one.

## Pipeline stages

| Stage | What it does |
| --- | --- |
| Checkout | `checkout scm` pulls the repository |
| Build | `npm ci` inside `node:20-alpine` |
| Test | `npm test` (`node --test`); a non-zero exit fails the build |
| Docker Build | `docker build` tagging `$IMAGE_NAME:$IMAGE_TAG` and `:latest` |
| Deploy | Stops the old container, runs the new one, curls the endpoint |

Environment variables are defined at the top of the `Jenkinsfile`:

```groovy
APP_NAME   = 'simple-node-docker'
IMAGE_NAME = 'simple-node-docker'
IMAGE_TAG  = "${env.BUILD_NUMBER}"
APP_PORT   = '3000'
```

## Setting up the Jenkins job

1. In Jenkins, create a new item → **Pipeline** (or **Multibranch Pipeline**).
2. Under **Pipeline** → **Definition**, choose **Pipeline script from SCM**.
3. Set **SCM** to **Git** and enter this repository's URL.
4. Set **Script Path** to `Jenkinsfile`.
5. Save and click **Build Now**.
6. Open the **Console Output** to follow the stages.

## Running the tests locally

```bash
npm ci
npm test
```

screenshots
<img width="1037" height="705" alt="Screenshot 2026-12-13 212405" src="https://github.com/user-attachments/assets/e0a8b460-5b9d-4d12-aba3-353dcfb4c074" />
<img width="1630" height="368" alt="Screenshot 2026-12-13 210134" src="https://github.com/user-attachments/assets/54e4a3fc-4af3-4ffd-9ef2-63bd3a24afa7" />

