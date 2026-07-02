import { createLogger , format , transports } from "winston";
const { combine , timestamp , json , colorize } = format ;


// custom format with console logging with colors

const consoleLogFormat = format.combine(
    format.colorize(),
    format.printf(({level , message , timestamp}) => {
        return `${level}: ${timestamp}: ${message}`;
    })
);


// create a Winston logger

const logger  = createLogger({
    level: "info",
    foramt: combine(colorize() , timestamp() , json()),
    transports: [
        new transports.Console({
            format: consoleLogFormat,
        }),
        new transports.File({ filename: "app.log"})
    ],
});

export default logger 