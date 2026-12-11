resource "aws_dynamodb_table" "bulletins" {
  name         = "${var.app_slug}-${var.env}-bulletins"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "bulletinId"
  attribute {
    name = "bulletinId"
    type = "S"
  }
}

resource "aws_dynamodb_table" "requests" {
  name         = "${var.app_slug}-${var.env}-requests"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "requestId"
  attribute {
    name = "requestId"
    type = "S"
  }
}

data "archive_file" "service_zip" {
  type        = "zip"
  source_file = "${path.module}/../backend/service.js"
  output_path = "${path.module}/service.zip"
}

data "aws_iam_policy_document" "lambda_assume" {
  statement {
    effect  = "Allow"
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "service_role" {
  name               = "${var.app_slug}-${var.env}-service-role"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume.json
}

resource "aws_iam_role_policy_attachment" "lambda_logs" {
  role       = aws_iam_role.service_role.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

data "aws_iam_policy_document" "ddb_rw" {
  statement {
    effect    = "Allow"
    actions   = ["dynamodb:Scan", "dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:Query"]
    resources = [aws_dynamodb_table.bulletins.arn, aws_dynamodb_table.requests.arn]
  }
}

resource "aws_iam_role_policy" "ddb_rw" {
  name   = "${var.app_slug}-${var.env}-ddb-rw"
  role   = aws_iam_role.service_role.id
  policy = data.aws_iam_policy_document.ddb_rw.json
}

resource "aws_lambda_function" "service" {
  function_name    = "${var.app_slug}-${var.env}-service"
  role             = aws_iam_role.service_role.arn
  handler          = "service.handler"
  runtime          = "nodejs22.x"
  filename         = data.archive_file.service_zip.output_path
  source_code_hash = data.archive_file.service_zip.output_base64sha256
  timeout          = 10

  environment {
    variables = {
      BULLETINS_TABLE = aws_dynamodb_table.bulletins.name
      REQUESTS_TABLE  = aws_dynamodb_table.requests.name
    }
  }
}

resource "aws_apigatewayv2_api" "gateway" {
  name          = "${var.app_slug}-${var.env}-gateway"
  protocol_type = "HTTP"

  cors_configuration {
    allow_origins = ["*"]
    allow_methods = ["GET", "POST", "OPTIONS"]
    allow_headers = ["Content-Type"]
    max_age       = 300
  }
}

resource "aws_apigatewayv2_integration" "service_int" {
  api_id                 = aws_apigatewayv2_api.gateway.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.service.invoke_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_route" "all" {
  api_id    = aws_apigatewayv2_api.gateway.id
  route_key = "ANY /{proxy+}"
  target    = "integrations/${aws_apigatewayv2_integration.service_int.id}"
}

resource "aws_apigatewayv2_stage" "default" {
  api_id      = aws_apigatewayv2_api.gateway.id
  name        = "$default"
  auto_deploy = true
}

resource "aws_lambda_permission" "apigw" {
  statement_id  = "AllowAPIGatewayInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.service.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.gateway.execution_arn}/*/*"
}
