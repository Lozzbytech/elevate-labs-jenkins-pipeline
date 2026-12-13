pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    environment {
        APP_NAME   = 'simple-node-docker'
        IMAGE_NAME = 'simple-node-docker'
        IMAGE_TAG  = "${env.BUILD_NUMBER}"
        APP_PORT   = '3000'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build') {
            agent {
                docker {
                    image 'node:20-alpine'
                    reuseNode true
                }
            }
            steps {
                sh 'npm ci'
            }
        }

        stage('Test') {
            agent {
                docker {
                    image 'node:20-alpine'
                    reuseNode true
                }
            }
            steps {
                sh 'npm test'
            }
        }

        stage('Docker Build') {
            steps {
                sh 'docker build -t $IMAGE_NAME:$IMAGE_TAG -t $IMAGE_NAME:latest .'
            }
        }

        stage('Deploy') {
            steps {
                sh 'docker rm -f $APP_NAME || true'
                sh 'docker run -d --name $APP_NAME -p $APP_PORT:3000 $IMAGE_NAME:$IMAGE_TAG'
                sh 'sleep 3 && curl -fsS http://localhost:$APP_PORT'
            }
        }
    }

    post {
        success {
            echo "Deployed ${env.IMAGE_NAME}:${env.IMAGE_TAG} on port ${env.APP_PORT}"
        }
        failure {
            sh 'docker logs $APP_NAME || true'
        }
        always {
            cleanWs()
        }
    }
}
