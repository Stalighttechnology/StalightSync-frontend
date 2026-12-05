import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface DashboardCardProps {
  title: string;
  description?: React.ReactNode;
  value?: React.ReactNode;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  onClick?: () => void;
  className?: string;
  id?: string;
}

const DashboardCard = ({
  title,
  description,
  value,
  icon,
  trend,
  onClick,
  className,
  id,
}: DashboardCardProps) => {
  return (
    <div id={id} className={cn("rounded-lg", className)}>
      <Card
        className={cn(
          "h-full flex flex-col transition-all duration-200 bg-card border-border shadow-sm hover:shadow-md",
          onClick
            ? "cursor-pointer hover:-translate-y-0.5 hover:border-primary/40"
            : "cursor-default"
        )}
        onClick={onClick}
      >
        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {title}
          </CardTitle>
          {icon && (
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
              {icon}
            </div>
          )}
        </CardHeader>
        <CardContent className="flex-1 pt-0">
          {value !== undefined && value !== null && (
            <div className="text-2xl font-bold text-foreground">{value}</div>
          )}
          {description && (
            <div className="text-xs mt-1.5 text-muted-foreground">{description}</div>
          )}
          {trend && (
            <div
              className={cn(
                "text-xs font-medium mt-1.5",
                trend.isPositive
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-rose-600 dark:text-rose-400"
              )}
            >
              {trend.isPositive ? "↑" : "↓"} {Math.abs(trend.value)}%
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardCard;
