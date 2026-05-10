import React from "react";
import { Progress, type CustomFlowbiteTheme } from "flowbite-react";

interface ProgressBarProps {
    progressLevel: number;
}

type ProgressColorKeys = "red" | "orange" | "green";

const customTheme: CustomFlowbiteTheme["progress"] = {
    base: "w-full overflow-hidden rounded-full bg-gray-200",
    label: "mb-1 flex justify-between font-medium text-gray-900",
    bar: "rounded-full transition-all duration-300",
    color: {
        red: "bg-red-500",
        orange: "bg-orange-400",
        green: "bg-green-500",
    },
    size: {
        sm: "h-1.5",
        md: "h-2.5",
        lg: "h-4",
        xl: "h-6",
    },
};

const getProgressColor = (level: number): ProgressColorKeys => {
    if (level >= 70) {
        return "green";
    } else if (level >= 49) {
        return "orange";
    } else {
        return "red";
    }
};

const ProgressBar: React.FC<ProgressBarProps> = ({ progressLevel }) => {
    const progressColor = getProgressColor(progressLevel);

    return (
        <Progress
            progress={progressLevel}
            color={progressColor}
            theme={customTheme}
            size="md"
        />
    );
};

export default ProgressBar;
