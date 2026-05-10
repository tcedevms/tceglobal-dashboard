export const dateDiff = (dateCommand: string, dateLimit: string) => {

    const formatdateCommand = dateCommand?.replace(/([0-9]{2})\/([0-9]{2})\/([0-9]{2})/, '$2/$1/$3')
    const formatdateDeadline = dateLimit?.replace(/([0-9]{2})\/([0-9]{2})\/([0-9]{2})/, '$2/$1/$3')

    const dateDeadline = new Date(formatdateDeadline);
    const date = new Date(formatdateCommand);
    // différence des heures
    const time_diff = dateDeadline.getTime() - date.getTime();

    // différence de jours
    const days_Diff = time_diff / (1000 * 3600 * 24);

    return Math.floor(days_Diff);
}