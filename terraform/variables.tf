variable "region" {
  description = "AWS region for Lakeside Network."
  type        = string
  default     = "eu-north-1"
}

variable "app_slug" {
  description = "Resource naming prefix."
  type        = string
  default     = "lakeside-net"
}

variable "env" {
  description = "Environment name."
  type        = string
  default     = "prod"
}

variable "github_repository" {
  description = "GitHub repository in owner/repo format."
  type        = string
  default     = "kiretwanicodem-byte/cloud_computing_exam"
}

variable "branch" {
  description = "Deployment branch."
  type        = string
  default     = "main"
}

variable "create_oidc_provider" {
  description = "False when reusing existing account OIDC provider."
  type        = bool
  default     = false
}
