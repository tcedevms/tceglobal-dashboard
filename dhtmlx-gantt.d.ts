// Create this file: src/types/dhtmlx-gantt.d.ts
declare module "dhtmlx-gantt" {
    interface GanttConfig {
        date_format?: string; // Add date_format property
        readonly?: boolean;
        columns?: any;
        start_date?: any;
        end_date?: any;



        // Add any other missing properties as needed
    }

    interface Gantt {
        config: GanttConfig;
        init(container: HTMLElement): void;
        parse(data: any): void;
        templates?: any;
        clearAll,
    }

    const gantt: Gantt;
    export default gantt;
}
