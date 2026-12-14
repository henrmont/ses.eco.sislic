import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DfdUpdateObjectComponent } from './dfd-update-object-component';

describe('DfdUpdateObjectComponent', () => {
  let component: DfdUpdateObjectComponent;
  let fixture: ComponentFixture<DfdUpdateObjectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DfdUpdateObjectComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DfdUpdateObjectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
