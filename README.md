# SplitFair | Final cloud project

[Open SplitFair](https://jayantan-splitfair.vercel.app/) · [Watch the 26-second demo](https://raw.githubusercontent.com/ADjayantan/aws-module-07-splitfair/main/docs/demo.mp4) · [AWS template](template.yaml)

Built for Module 07 of the AWS Cloud & DevOps internship at Codomax Digital Solutions by Jayantan AD.

**Deployment status.** The working site and API run on Vercel. The AWS SAM template passed local validation for Mumbai. AWS account setup still blocks deployment, so the AWS resources and their permissions have not been verified in a live stack.

## The problem

If three friends pay ₹33.33 each for a ₹100 bill, one paisa is missing. SplitFair uses integers throughout the calculation. It converts the amount to paise, divides it evenly and gives the first few people one extra paisa until the remainder reaches zero.

Enter the bill, select 2–20 people and click **Split equally**. The receipt shows the individual shares and their sum. **Copy split** copies a plain-text receipt.

## Architecture

![Proposed AWS architecture with API Gateway, Lambda, IAM and CloudWatch Logs](docs/architecture.svg)

The live Vercel build copies `src/index.html` into the public directory. Its `api/split.mjs` adapter forwards the POST request to the same handler used in the AWS design.

The proposed AWS stack uses four services.

1. Amazon API Gateway exposes two public HTTPS routes on the same origin. A GET serves the page and a POST calculates the bill.
2. AWS Lambda runs the Node.js handler. The function checks inputs and returns JSON for the calculation.
3. AWS IAM supplies the Lambda execution role for basic logging. SAM generates the invoke permission for API Gateway.
4. Amazon CloudWatch Logs keeps the function logs for seven days.

## Request and response

```http
POST /api/split
Content-Type: application/json

{"amount":"100","people":3}
```

```json
{"currency":"INR","totalPaise":10000,"sharesPaise":[3334,3333,3333]}
```

The amount is a decimal string with at most seven digits before the decimal point and two after it. Everyone must receive at least one paisa. Invalid requests return HTTP 400. No names, card data or login are required. The application stores no bills and does not log request bodies. The AWS template sets a target of five requests per second with a burst of ten. These settings apply to the proposed AWS API.

## Reproduce the checks

Use Node.js 24 or newer. No external packages are needed for the calculations.

```sh
npm test
npm run build
```

The tests cover the homepage, leftover paise, totals across all supported group sizes, input errors and invalid routes. The recorded demo shows the Vercel deployment with three- and four-person examples.

## Deploy after AWS activation

Install the AWS SAM CLI and configure an authorized AWS profile. The stack creates public endpoints, an execution role and a log group. Review permissions and potential usage charges before deployment.

```sh
sam validate --lint
sam build
sam deploy --guided --stack-name jayantan-splitfair --region ap-south-1
```

Open the Website output, split ₹100 among three people and verify that the shares total ₹100. For an invalid-input check, enter 1.001. Confirm the error appears and the previous receipt clears. Review invocation logs in CloudWatch. Remove the demo stack when it is no longer needed with `sam delete --stack-name jayantan-splitfair --region ap-south-1`.

[AWS HTTP API event reference](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/sam-property-function-httpapi.html) · [Lambda logging](https://docs.aws.amazon.com/lambda/latest/dg/monitoring-cloudwatchlogs.html)
