import React from "react";
import { Link } from "react-router-dom";

const VARIANT_CLASS = {
  primary: "btn-primary",
  default: "btn-primary",
  ghost: "btn-ghost",
  solid: "btn-solid",
  danger: "btn-danger",
};

export function Button({
  variant = "primary",
  size,
  to,
  href,
  className = "",
  type = "button",
  children,
  ...props
}) {
  const classes = [
    "btn",
    VARIANT_CLASS[variant] || "btn-primary",
    size === "sm" ? "btn-sm" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }
  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}

export const buttonVariants = () => "btn";
