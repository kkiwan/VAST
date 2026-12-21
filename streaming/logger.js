const AWS = require('aws-sdk');

// AWS 설정
AWS.config.update({
  region: process.env.AWS_REGION || 'ap-northeast-2'
});

// 로컬 개발시 프로파일 사용, EC2에서는 IAM Role 사용
if (process.env.AWS_PROFILE) {
  AWS.config.credentials = new AWS.SharedIniFileCredentials({
    profile: process.env.AWS_PROFILE
  });
}

const cloudWatchLogs = new AWS.CloudWatchLogs();
const LOG_GROUP = process.env.LOG_GROUP || '/aws/ec2/vast-player';

function getLogStream() {
  const now = new Date();
  const date = now.toISOString().split('T')[0];
  const env = process.env.NODE_ENV === 'production' ? 'prod' : 
              process.env.NODE_ENV === 'development' ? 'dev' : 'local';
  return `${env}/${date}`;
}

async function logToCloudWatch(level, message, error = null) {
  const timestamp = Date.now();
  const logEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...(error && { error: error.stack || error.toString() })
  };
  
  const logMessage = JSON.stringify(logEntry);
  
  try {
    const logStreamName = getLogStream();
    
    // 로그 그룹 생성 (이미 있으면 무시)
    try {
      await cloudWatchLogs.createLogGroup({ logGroupName: LOG_GROUP }).promise();
    } catch (err) {
      if (err.code !== 'ResourceAlreadyExistsException') throw err;
    }
    
    // 로그 스트림 생성 (이미 있으면 무시)
    try {
      await cloudWatchLogs.createLogStream({
        logGroupName: LOG_GROUP,
        logStreamName
      }).promise();
    } catch (err) {
      if (err.code !== 'ResourceAlreadyExistsException') throw err;
    }
    
    // 로그 전송
    await cloudWatchLogs.putLogEvents({
      logGroupName: LOG_GROUP,
      logStreamName,
      logEvents: [{
        timestamp,
        message: logMessage
      }]
    }).promise();
    
  } catch (err) {
    console.error('CloudWatch 로그 전송 실패:', err);
  }
}

module.exports = {
  info: (message) => logToCloudWatch('INFO', message),
  error: (message, error) => logToCloudWatch('ERROR', message, error),
  warn: (message) => logToCloudWatch('WARN', message)
};
