import React from "react";

const buttonVariants = {
  primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg",
  secondary: "bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300",
  success: "bg-green-500 text-white hover:bg-green-600 shadow-md hover:shadow-lg",
  danger: "bg-red-600 text-white hover:bg-red-700 transition-colors",
  outline: "bg-white border border-gray-300 text-gray-700 hover:bg-blue-50/40",
  gradient: "bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700 shadow-lg hover:shadow-xl",
  ghost: "bg-transparent text-gray-700 hover:bg-gray-100",
};

const buttonSizes = {
  small: "px-3 py-1 text-sm",
  medium: "px-4 py-3 text-[15px]",
  large: "px-6 py-3 text-lg",
};

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof buttonVariants;
  size?: keyof typeof buttonSizes;
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
  isLoading?: boolean;
  fullWidth?: boolean;
}

const Button: React.FC<ButtonProps> = ({
  variant = "gradient",
  size = "medium",
  icon,
  iconPosition = "left",
  isLoading = false,
  fullWidth = false,
  children,
  className = "",
  ...props
}) => {
  const combinedClasses = `
     items-center justify-center cursor-pointer flex font-medium rounded-xl transition-all duration-300
    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500
    ${buttonVariants[variant]}
    ${buttonSizes[size]}
    ${isLoading || props.disabled ? "opacity-50 cursor-not-allowed" : ""}
    ${fullWidth ? "w-full" : ""}
    ${className}
  `;

  return (
    <button 
      className={combinedClasses.trim()} 
      disabled={isLoading || props.disabled}
      suppressHydrationWarning
      {...props}
    >
      {isLoading && (
        <div className="mr-2 w-4 h-4 border-2 border-current flex border-t-transparent rounded-full animate-spin"></div>
      )}
      
      {icon && iconPosition === "left" && !isLoading && (
        <span className="mr-2">{icon}</span>
      )}
      
      <span>{isLoading ? "Processing..." : children}</span>
      
      {icon && iconPosition === "right" && (
        <span className="ml-2">{icon}</span>
      )}
    </button>
  );
};

export default Button;
