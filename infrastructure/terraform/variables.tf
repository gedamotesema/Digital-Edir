# ============================================
# VARIABLES
# ============================================

variable "project_name" {
  description = "Project name for resource naming"
  type        = string
  default     = "edir-platform"
}

variable "environment" {
  description = "Environment (development, staging, production)"
  type        = string
  default     = "development"

  validation {
    condition     = contains(["development", "staging", "production"], var.environment)
    error_message = "Environment must be development, staging, or production."
  }
}

variable "aws_region" {
  description = "AWS region"
  type        = string
  default     = "eu-north-1"
}

variable "owner" {
  description = "Project owner"
  type        = string
  default     = "gedamo"
}

# ============================================
# NETWORKING
# ============================================

variable "vpc_cidr" {
  description = "VPC CIDR block"
  type        = string
  default     = "10.0.0.0/16"
}

variable "public_subnet_cidrs" {
  description = "Public subnet CIDR blocks"
  type        = list(string)
  default     = ["10.0.1.0/24", "10.0.2.0/24"]
}

variable "private_subnet_cidrs" {
  description = "Private subnet CIDR blocks"
  type        = list(string)
  default     = ["10.0.3.0/24", "10.0.4.0/24"]
}

# ============================================
# EC2
# ============================================

variable "ec2_instance_type" {
  description = "EC2 instance type"
  type        = string
  default     = "t3.micro"
}

variable "ec2_ami" {
  description = "EC2 AMI ID"
  type        = string
  default     = "ami-0c7217cdde317cfec" # Ubuntu 22.04 LTS in us-east-1
}

variable "ec2_key_name" {
  description = "EC2 key pair name"
  type        = string
  default     = "edir-platform-key"
}

variable "ec2_volume_size" {
  description = "EC2 root volume size (GB)"
  type        = number
  default     = 20
}

variable "allowed_ssh_cidrs" {
  description = "Allowed SSH CIDR blocks"
  type        = list(string)
  default     = ["0.0.0.0/0"] # Change to your IP in production
}
