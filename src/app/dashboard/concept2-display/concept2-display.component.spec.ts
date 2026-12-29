import { ComponentFixture, TestBed } from "@angular/core/testing";
import { beforeEach, describe, expect, it } from "vitest";

import { ICalculatedMetrics } from "../../../common/common.interfaces";
import { createMockMetrics } from "../tiles/dashboard-tile.test.helpers";

import { Concept2DisplayComponent, formatPaceWithTenths } from "./concept2-display.component";

describe("Concept2DisplayComponent", (): void => {
    let component: Concept2DisplayComponent;
    let fixture: ComponentFixture<Concept2DisplayComponent>;

    const baseMetrics: ICalculatedMetrics = createMockMetrics();

    const textOf = (metric: string): string =>
        (fixture.nativeElement as HTMLElement)
            .querySelector(`[data-metric="${metric}"] .value`)
            ?.textContent?.trim() ?? "";

    beforeEach(async (): Promise<void> => {
        await TestBed.configureTestingModule({
            imports: [Concept2DisplayComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(Concept2DisplayComponent);
        component = fixture.componentInstance;
        fixture.componentRef.setInput("rowingData", baseMetrics);
        fixture.componentRef.setInput("elapseTime", 0);
    });

    describe("formatPaceWithTenths", (): void => {
        it("should format seconds per 500m as m:ss.t", (): void => {
            expect(formatPaceWithTenths(244.7)).toBe("4:04.7");
        });

        it("should carry rounding of tenths into seconds and minutes", (): void => {
            expect(formatPaceWithTenths(119.96)).toBe("2:00.0");
        });

        it("should return -- for zero, negative and non finite values", (): void => {
            expect(formatPaceWithTenths(0)).toBe("--");
            expect(formatPaceWithTenths(-1)).toBe("--");
            expect(formatPaceWithTenths(Infinity)).toBe("--");
            expect(formatPaceWithTenths(NaN)).toBe("--");
        });
    });

    describe("averagePace", (): void => {
        it("should be elapsed time per 500m of session distance", (): void => {
            fixture.componentRef.setInput("rowingData", { ...baseMetrics, distance: 1000 * 100 });
            fixture.componentRef.setInput("elapseTime", 240);

            expect(component.averagePace()).toBe("2:00.0");
        });

        it("should be -- before any distance or time", (): void => {
            fixture.componentRef.setInput("rowingData", { ...baseMetrics, distance: 0 });
            fixture.componentRef.setInput("elapseTime", 30);

            expect(component.averagePace()).toBe("--");

            fixture.componentRef.setInput("rowingData", { ...baseMetrics, distance: 500 });
            fixture.componentRef.setInput("elapseTime", 0);

            expect(component.averagePace()).toBe("--");
        });
    });

    describe("projectedDistance", (): void => {
        it("should project current speed over 30 minutes", (): void => {
            fixture.componentRef.setInput("rowingData", { ...baseMetrics, speed: 500 / 190 });

            expect(component.projectedDistance()).toBe(4737);
        });

        it("should be undefined when not moving", (): void => {
            fixture.componentRef.setInput("rowingData", { ...baseMetrics, speed: 0 });

            expect(component.projectedDistance()).toBeUndefined();
        });
    });

    describe("rendering", (): void => {
        it("should show all values in Concept2 order", (): void => {
            fixture.componentRef.setInput("rowingData", {
                ...baseMetrics,
                speed: 500 / 190,
                strokeRate: 44,
                distance: 16 * 100,
                distPerStroke: 8.04,
                dragFactor: 125,
            });
            fixture.componentRef.setInput("elapseTime", 8);
            fixture.detectChanges();

            expect(textOf("time")).toBe("0:08");
            expect(textOf("strokeRate")).toBe("44");
            expect(textOf("pace")).toBe("3:10");
            expect(textOf("distance")).toBe("16");
            expect(textOf("averagePace")).toBe("4:10.0");
            expect(textOf("distPerStroke")).toBe("8");
            expect(textOf("projectedDistance")).toBe("4737");
            expect(textOf("dragFactor")).toBe("125");
        });

        it("should show -- placeholders when idle", (): void => {
            fixture.componentRef.setInput("rowingData", {
                ...baseMetrics,
                speed: 0,
                strokeRate: 0,
                distance: 0,
                dragFactor: 0,
            });
            fixture.detectChanges();

            expect(textOf("pace")).toBe("--");
            expect(textOf("strokeRate")).toBe("--");
            expect(textOf("averagePace")).toBe("--");
            expect(textOf("projectedDistance")).toBe("--");
            expect(textOf("dragFactor")).toBe("--");
        });
    });
});
