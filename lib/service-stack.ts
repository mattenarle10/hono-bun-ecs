import * as cdk from 'aws-cdk-lib'
import { Construct } from 'constructs'
import * as ec2 from 'aws-cdk-lib/aws-ec2'
import * as ecrAssets from 'aws-cdk-lib/aws-ecr-assets'
import * as ecs from 'aws-cdk-lib/aws-ecs'
import * as ecsPatterns from 'aws-cdk-lib/aws-ecs-patterns'
import * as logs from 'aws-cdk-lib/aws-logs'

export class ServiceStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props)

    const vpc = new ec2.Vpc(this, 'Vpc', {
      maxAzs: 2,
      natGateways: 0,
    })

    const cluster = new ecs.Cluster(this, 'Cluster', {
      vpc,
    })

    const logGroup = new logs.LogGroup(this, 'LogGroup', {
      retention: logs.RetentionDays.ONE_WEEK,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    })

    const service = new ecsPatterns.ApplicationLoadBalancedFargateService(
      this,
      'HonoService',
      {
        cluster,
        assignPublicIp: true,
        circuitBreaker: {
          rollback: true,
        },
        desiredCount: 1,
        cpu: 256,
        maxHealthyPercent: 200,
        memoryLimitMiB: 512,
        minHealthyPercent: 100,
        publicLoadBalancer: true,
        runtimePlatform: {
          cpuArchitecture: ecs.CpuArchitecture.ARM64,
          operatingSystemFamily: ecs.OperatingSystemFamily.LINUX,
        },
        taskImageOptions: {
          image: ecs.ContainerImage.fromAsset('.', {
            platform: ecrAssets.Platform.LINUX_ARM64,
          }),
          containerPort: 3000,
          environment: {
            HOST: '0.0.0.0',
            NODE_ENV: 'production',
            PORT: '3000',
          },
          logDriver: ecs.LogDrivers.awsLogs({
            streamPrefix: 'hono-bun-ecs',
            logGroup,
          }),
        },
      }
    )

    service.targetGroup.configureHealthCheck({
      path: '/health',
      healthyHttpCodes: '200',
    })

    new cdk.CfnOutput(this, 'ServiceUrl', {
      value: `http://${service.loadBalancer.loadBalancerDnsName}`,
    })
  }
}
