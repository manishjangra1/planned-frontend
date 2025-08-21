# use official nodejs image
FROM node:18-alpine AS deps


#set working directory
WORKDIR /app


#install pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

#Copy package files and install deps
COPY package.json pnpm-lock.ymal ./

#copy rest of the app
FROM node:18-alpine AS builder
WORKDIR /app