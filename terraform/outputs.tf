output "bucket_name" {
  value = aws_s3_bucket.site.id
}

output "website_url" {
  value = "http://${aws_s3_bucket_website_configuration.site.website_endpoint}"
}

output "api_endpoint" {
  value = aws_apigatewayv2_api.gateway.api_endpoint
}

output "lambda_function" {
  value = aws_lambda_function.service.function_name
}

output "cd_role_arn" {
  value = aws_iam_role.cd_role.arn
}
