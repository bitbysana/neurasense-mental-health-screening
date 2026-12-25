import React from "react";

interface Props {
  icon: string;
  iconColor?: string;
  title: string;
  value: number | string;
  subtitle?: string;
  bgColor?: string;
}

const AnalyticsCard: React.FC<Props> = ({ icon, iconColor, title, value, subtitle, bgColor }) => {
  return (
    <div className="analytics-card">
      <div
        className="card-icon"
        style={{
          backgroundColor: bgColor || "#F8F9FA",
          color: iconColor || "#191919",
        }}
      >
        <i className={icon}></i>
      </div>
      <div className="card-info">
        <span className="card-title">{title}</span>
        <div className="card-value">
          <span className="value">{value}</span>
          {subtitle && <span className="subtitle">{subtitle}</span>}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsCard;
