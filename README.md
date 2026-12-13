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

## Running the app manually

```bash
# Build the image
docker build -t simple-node-docker:local .

# Run it
docker run -d --name simple-node-docker -p 3000:3000 simple-node-docker:local

# Verify
curl http://localhost:3000
# -> Hello from Node.js in Docker!
```

## Running the tests locally

```bash
npm ci
npm test
```

## Deploying to a registry (optional)

The current Deploy stage runs the container on the Docker host reachable by the
Jenkins agent. To push to a registry instead, replace the Deploy stage:

```groovy
stage('Push') {
    steps {
        withCredentials([usernamePassword(
            credentialsId: 'dockerhub',
            usernameVariable: 'DOCKER_USER',
            passwordVariable: 'DOCKER_PASS'
        )]) {
            sh 'echo "$DOCKER_PASS" | docker login -u "$DOCKER_USER" --password-stdin'
            sh 'docker push $IMAGE_NAME:$IMAGE_TAG'
            sh 'docker push $IMAGE_NAME:latest'
        }
    }
}
```

Add the credentials under **Manage Jenkins → Credentials** with ID `dockerhub`,
then let your orchestrator (Kubernetes, Swarm, Compose, etc.) pull the image.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `permission denied` on the Docker socket | Add the Jenkins user to the `docker` group and restart Jenkins |
| `docker: command not found` | Install Docker on the agent or label that agent for `docker` |
| Test stage fails | Run `npm test` locally to see the failing assertion |
| Port `3000` already in use | Change `APP_PORT` in the `Jenkinsfile` |
| Deploy ran but `curl` fails | Check container logs: `docker logs simple-node-docker` |
