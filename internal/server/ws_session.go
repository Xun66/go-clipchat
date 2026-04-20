package server

import "time"

const maxWSSessionDuration = 630 * time.Second

func wsSessionDeadline(joinedAt time.Time) time.Time {
	return joinedAt.Add(maxWSSessionDuration)
}

func wsReadDeadline(now time.Time, sessionDeadline time.Time) time.Time {
	idleDeadline := now.Add(pongWait)
	if idleDeadline.Before(sessionDeadline) {
		return idleDeadline
	}
	return sessionDeadline
}
