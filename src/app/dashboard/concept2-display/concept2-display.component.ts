import { DecimalPipe } from "@angular/common";
import { ChangeDetectionStrategy, Component, computed, input, InputSignal, Signal } from "@angular/core";

import { ICalculatedMetrics } from "../../../common/common.interfaces";
import { RoundNumberPipe } from "../../../common/utils/round-number.pipe";
import { SecondsToTimePipe } from "../../../common/utils/seconds-to-time.pipe";

export const PROJECTION_SECONDS = 30 * 60;

export function formatPaceWithTenths(secondsPer500m: number): string {
    if (!Number.isFinite(secondsPer500m) || secondsPer500m <= 0) {
        return "--";
    }

    const totalTenths = Math.round(secondsPer500m * 10);
    const minutes = Math.floor(totalTenths / 600);
    const seconds = Math.floor((totalTenths % 600) / 10);
    const tenths = totalTenths % 10;

    return `${minutes}:${seconds.toString().padStart(2, "0")}.${tenths}`;
}

@Component({
    selector: "app-concept2-display",
    templateUrl: "./concept2-display.component.html",
    styleUrls: ["./concept2-display.component.scss"],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DecimalPipe, RoundNumberPipe, SecondsToTimePipe],
})
export class Concept2DisplayComponent {
    readonly rowingData: InputSignal<ICalculatedMetrics> = input.required<ICalculatedMetrics>();
    readonly elapseTime: InputSignal<number> = input.required<number>();

    readonly distanceMeters: Signal<number> = computed((): number => this.rowingData().distance / 100);

    readonly averagePace: Signal<string> = computed((): string => {
        const distance = this.distanceMeters();
        const elapsed = this.elapseTime();

        if (distance <= 0 || elapsed <= 0) {
            return "--";
        }

        return formatPaceWithTenths((elapsed * 500) / distance);
    });

    readonly projectedDistance: Signal<number | undefined> = computed((): number | undefined => {
        const speed = this.rowingData().speed;

        return speed > 0 ? Math.round(speed * PROJECTION_SECONDS) : undefined;
    });
}
