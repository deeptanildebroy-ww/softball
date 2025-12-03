
import React from 'react'
import { ALL_POSITION } from '../constants/databaseConstants'

type playerRoleType = {
    type: string,
    position: string
}
export default function playerRole({ type, position }: playerRoleType) {
    if (type.toLowerCase() == "flex") {
        return ALL_POSITION["FLEX"]
    }
    const posKey = position.toUpperCase() as keyof typeof ALL_POSITION;
    return ALL_POSITION[posKey];
}