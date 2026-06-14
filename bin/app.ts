#!/usr/bin/env bun
import * as cdk from 'aws-cdk-lib'
import { ServiceStack } from '../lib/service-stack.js'

const app = new cdk.App()

new ServiceStack(app, 'ServiceStack', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION ?? 'us-east-1',
  },
})
