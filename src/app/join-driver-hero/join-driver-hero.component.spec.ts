import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JoinDriverHeroComponent } from './join-driver-hero.component';

describe('JoinDriverHeroComponent', () => {
  let component: JoinDriverHeroComponent;
  let fixture: ComponentFixture<JoinDriverHeroComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JoinDriverHeroComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JoinDriverHeroComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
